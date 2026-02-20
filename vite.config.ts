import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'

// Load env from parent directory
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY || '';
const NVIDIA_MODEL = 'meta/llama-3.3-70b-instruct';
const NVIDIA_BASE_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';

// Custom plugin to handle API requests
const apiPlugin = () => ({
  name: 'api-server',
  configureServer(server) {
    server.middlewares.use('/api', (req, res, next) => {
      // ── AI Chat endpoint ──────────────────────────────
      if (req.url === '/chat' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
          try {
            const { messages } = JSON.parse(body);
            if (!NVIDIA_API_KEY || NVIDIA_API_KEY === 'your_nvidia_api_key_here') {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'NVIDIA_API_KEY not configured in .env' }));
              return;
            }

            // ── Read live OpenHive data ──────────────────
            const readJSON = (file: string) => {
              try { return JSON.parse(fs.readFileSync(path.resolve(__dirname, 'public/' + file), 'utf-8')); }
              catch { return null; }
            };
            const tasksData = readJSON('tasks.json');
            const contentData = readJSON('content.json');
            const calendarData = readJSON('calendar.json');
            const memoriesData = readJSON('memories.json');
            const botsData = readJSON('bots.json');

            const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

            const systemPrompt = `You are HiveBot, the AI assistant for OpenHive — a modern AI-powered agency management platform. Today is ${today}.

## Your Personality
- Friendly, professional, and concise
- Use markdown formatting: **bold**, bullet points, numbered lists, tables
- Use relevant emojis sparingly to make responses engaging
- Keep responses focused and actionable
- When giving status updates, reference the REAL data below

## LIVE PLATFORM DATA (this is the real, current state of OpenHive)

### 📋 Tasks (${tasksData?.tasks?.length || 0} total)
${JSON.stringify(tasksData?.tasks || [], null, 2)}

### 📝 Content Pipeline (${contentData?.items?.length || 0} items)
${JSON.stringify(contentData?.items || [], null, 2)}

### 📅 Calendar Events (${calendarData?.events?.length || 0} events)
${JSON.stringify(calendarData?.events || [], null, 2)}

### 🧠 Memories (${memoriesData?.memories?.length || 0} stored)
${JSON.stringify(memoriesData?.memories || [], null, 2)}

### 🤖 Bots (${Array.isArray(botsData) ? botsData.length : 0} configured)
${JSON.stringify(Array.isArray(botsData) ? botsData.map((b: any) => ({ name: b.name, status: b.status, steps: b.nodes?.length })) : [], null, 2)}

## ACTION CAPABILITIES
When the user asks you to CREATE, ADD, or BUILD something, you MUST include an action block at the END of your response. Use this exact format:

\`\`\`action
{"type": "ACTION_TYPE", "data": { ... }}
\`\`\`

Available actions:
1. **create_task** — \`{"type":"create_task","data":{"title":"...","status":"To Do","assignee":"User"}}\`
2. **create_content** — \`{"type":"create_content","data":{"title":"...","stage":"Idea","script":"...","assignee":"User"}}\`
3. **create_memory** — \`{"type":"create_memory","data":{"title":"...","type":"Context|Decision|Preference|Note","content":"...","tags":["tag1"]}}\`
4. **create_event** — \`{"type":"create_event","data":{"title":"...","type":"Task|Meeting|Cron","date":"ISO_DATE","status":"Scheduled"}}\`

IMPORTANT RULES FOR ACTIONS:
- Always include the action block when the user asks to create/add/build something
- Place the action block at the very END of your response, after your conversational text
- You can include MULTIPLE action blocks if the user asks for multiple things
- ALWAYS confirm what you created in your conversational text BEFORE the action block
- Use realistic dates (today's date or in the near future) for events`;

            const apiMessages = [
              { role: 'system', content: systemPrompt },
              ...messages.map((m: any) => ({ role: m.role, content: m.content }))
            ];

            const response = await fetch(NVIDIA_BASE_URL, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${NVIDIA_API_KEY}`,
              },
              body: JSON.stringify({
                model: NVIDIA_MODEL,
                messages: apiMessages,
                max_tokens: 2048,
                temperature: 0.7,
                top_p: 0.9,
              }),
            });

            if (!response.ok) {
              const errText = await response.text();
              console.error('NVIDIA API error:', response.status, errText);
              res.statusCode = response.status;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: `AI API error: ${response.status}` }));
              return;
            }

            const data = await response.json();
            let content = data.choices?.[0]?.message?.content || 'Sorry, I couldn\'t generate a response.';

            // ── Parse and execute action blocks ──────────
            const actionResults: string[] = [];
            const actionRegex = /```action\s*\n([\s\S]*?)\n```/g;
            let actionMatch;

            while ((actionMatch = actionRegex.exec(content)) !== null) {
              try {
                const action = JSON.parse(actionMatch[1].trim());

                if (action.type === 'create_task' && action.data?.title) {
                  const tasks = readJSON('tasks.json') || { tasks: [] };
                  const newTask = { id: String(Date.now()), ...action.data };
                  tasks.tasks.push(newTask);
                  fs.writeFileSync(path.resolve(__dirname, 'public/tasks.json'), JSON.stringify(tasks, null, 4));
                  actionResults.push(`✅ Task created: "${action.data.title}"`);
                }

                if (action.type === 'create_content' && action.data?.title) {
                  const content2 = readJSON('content.json') || { items: [] };
                  const newItem = { id: String(Date.now()), attachments: [], ...action.data };
                  content2.items.push(newItem);
                  fs.writeFileSync(path.resolve(__dirname, 'public/content.json'), JSON.stringify(content2));
                  actionResults.push(`✅ Content created: "${action.data.title}"`);
                }

                if (action.type === 'create_memory' && action.data?.title) {
                  const mem = readJSON('memories.json') || { memories: [] };
                  const newMem = { id: String(Date.now()), date: new Date().toISOString(), ...action.data };
                  mem.memories.push(newMem);
                  fs.writeFileSync(path.resolve(__dirname, 'public/memories.json'), JSON.stringify(mem, null, 2));
                  actionResults.push(`✅ Memory saved: "${action.data.title}"`);
                }

                if (action.type === 'create_event' && action.data?.title) {
                  const cal = readJSON('calendar.json') || { events: [] };
                  const newEvt = { id: String(Date.now()), ...action.data };
                  cal.events.push(newEvt);
                  fs.writeFileSync(path.resolve(__dirname, 'public/calendar.json'), JSON.stringify(cal, null, 2));
                  actionResults.push(`✅ Calendar event created: "${action.data.title}"`);
                }
              } catch (e2) {
                console.error('Action parse error:', e2);
              }
            }

            // Remove action blocks from visible response
            content = content.replace(/```action\s*\n[\s\S]*?\n```/g, '').trim();

            // Append action confirmations
            if (actionResults.length > 0) {
              content += '\n\n---\n' + actionResults.join('\n');
            }

            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ content, actions: actionResults }));
          } catch (e) {
            console.error('Chat endpoint error:', e);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Internal server error' }));
          }
        });
        return;
      }
      if (req.url === '/content' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
          try {
            const filePath = path.resolve(__dirname, 'public/content.json');
            // Ensure we are writing valid JSON
            JSON.parse(body); 
            fs.writeFileSync(filePath, body);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true }));
          } catch (e) {
            console.error(e);
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Failed to save' }));
          }
        });
        return;
      }
      if (req.url === '/calendar' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
          try {
            const filePath = path.resolve(__dirname, 'public/calendar.json');
            JSON.parse(body); 
            fs.writeFileSync(filePath, body);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true }));
          } catch (e) {
            console.error(e);
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Failed to save' }));
          }
        });
        return;
      }
      if (req.url === '/memories' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
          try {
            const filePath = path.resolve(__dirname, 'public/memories.json');
            JSON.parse(body); 
            fs.writeFileSync(filePath, body);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true }));
          } catch (e) {
            console.error(e);
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Failed to save' }));
          }
        });
        return;
      }
      if (req.url === '/bots' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
          try {
            const filePath = path.resolve(__dirname, 'public/bots.json');
            JSON.parse(body); 
            fs.writeFileSync(filePath, body);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true }));
          } catch (e) {
            console.error(e);
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Failed to save' }));
          }
        });
        return;
      }
      next();
    });
  }
});

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), apiPlugin()],
})

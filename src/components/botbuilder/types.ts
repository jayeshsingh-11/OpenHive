export interface BotNode {
  id: string;
  type: 'trigger' | 'condition' | 'action' | 'delay' | 'ai_process';
  platformId: string;
  eventId: string;
  config: Record<string, string>;
  position: { x: number; y: number };
}

export interface Connection {
  from: string;
  to: string;
  label?: string;
}

export interface Bot {
  id: string;
  name: string;
  description: string;
  avatar: string;
  status: 'active' | 'paused' | 'draft';
  nodes: BotNode[];
  connections: Connection[];
  runs: number;
  lastRun: string;
  createdAt: string;
}

export interface Platform {
  id: string; name: string; color: string; emoji: string;
  triggers: { id: string; label: string; fields?: { key: string; label: string; placeholder: string }[] }[];
  actions: { id: string; label: string; fields?: { key: string; label: string; placeholder: string }[] }[];
}

export const platforms: Platform[] = [
  { id: 'whatsapp', name: 'WhatsApp', color: '#25D366', emoji: '💬',
    triggers: [
      { id: 'msg_received', label: 'Message Received' },
      { id: 'keyword', label: 'Keyword Detected', fields: [{ key: 'keyword', label: 'Keyword', placeholder: 'e.g. hello, help' }] },
      { id: 'new_contact', label: 'New Contact' },
    ],
    actions: [
      { id: 'send_msg', label: 'Send Message', fields: [{ key: 'message', label: 'Message', placeholder: 'Type your message...' }] },
      { id: 'send_template', label: 'Send Template', fields: [{ key: 'template', label: 'Template Name', placeholder: 'welcome_msg' }] },
      { id: 'add_label', label: 'Add Label', fields: [{ key: 'label', label: 'Label', placeholder: 'VIP Customer' }] },
    ],
  },
  { id: 'instagram', name: 'Instagram', color: '#E4405F', emoji: '📸',
    triggers: [
      { id: 'dm_received', label: 'DM Received' },
      { id: 'new_follower', label: 'New Follower' },
      { id: 'mention', label: 'Mentioned in Story' },
      { id: 'comment', label: 'New Comment' },
    ],
    actions: [
      { id: 'reply_dm', label: 'Reply to DM', fields: [{ key: 'message', label: 'Reply', placeholder: 'Thanks for reaching out!' }] },
      { id: 'post', label: 'Create Post', fields: [{ key: 'caption', label: 'Caption', placeholder: 'Post caption...' }] },
      { id: 'reply_comment', label: 'Reply to Comment', fields: [{ key: 'message', label: 'Reply', placeholder: 'Thanks!' }] },
    ],
  },
  { id: 'discord', name: 'Discord', color: '#5865F2', emoji: '🎮',
    triggers: [
      { id: 'msg', label: 'Message in Channel' },
      { id: 'join', label: 'Member Joined' },
      { id: 'reaction', label: 'Reaction Added' },
    ],
    actions: [
      { id: 'send', label: 'Send Message', fields: [{ key: 'message', label: 'Message', placeholder: 'Welcome!' }] },
      { id: 'role', label: 'Assign Role', fields: [{ key: 'role', label: 'Role Name', placeholder: 'Member' }] },
      { id: 'create_thread', label: 'Create Thread', fields: [{ key: 'channel', label: 'Channel', placeholder: '#general' }] },
    ],
  },
  { id: 'telegram', name: 'Telegram', color: '#26A5E4', emoji: '✈️',
    triggers: [
      { id: 'msg', label: 'Message Received' },
      { id: 'command', label: 'Bot Command', fields: [{ key: 'command', label: 'Command', placeholder: '/start' }] },
    ],
    actions: [
      { id: 'send', label: 'Send Message', fields: [{ key: 'message', label: 'Message', placeholder: 'Hello!' }] },
      { id: 'send_photo', label: 'Send Photo', fields: [{ key: 'url', label: 'Photo URL', placeholder: 'https://...' }] },
    ],
  },
  { id: 'email', name: 'Email', color: '#EA4335', emoji: '📧',
    triggers: [
      { id: 'received', label: 'Email Received' },
      { id: 'opened', label: 'Email Opened' },
    ],
    actions: [
      { id: 'send', label: 'Send Email', fields: [{ key: 'to', label: 'To', placeholder: 'user@email.com' }, { key: 'subject', label: 'Subject', placeholder: 'Hello' }, { key: 'body', label: 'Body', placeholder: 'Email body...' }] },
      { id: 'forward', label: 'Forward Email', fields: [{ key: 'to', label: 'Forward To', placeholder: 'team@email.com' }] },
    ],
  },
  { id: 'x', name: 'X (Twitter)', color: '#000', emoji: '𝕏',
    triggers: [
      { id: 'mention', label: 'Mentioned' },
      { id: 'dm', label: 'DM Received' },
    ],
    actions: [
      { id: 'tweet', label: 'Post Tweet', fields: [{ key: 'text', label: 'Tweet', placeholder: 'Your tweet...' }] },
      { id: 'reply', label: 'Reply to Tweet', fields: [{ key: 'text', label: 'Reply', placeholder: 'Reply text...' }] },
    ],
  },
  { id: 'sheets', name: 'Google Sheets', color: '#34A853', emoji: '📊',
    triggers: [{ id: 'new_row', label: 'New Row Added' }],
    actions: [
      { id: 'add_row', label: 'Add Row', fields: [{ key: 'sheet', label: 'Sheet Name', placeholder: 'Sheet1' }, { key: 'data', label: 'Data', placeholder: '{{sender}}, {{message}}' }] },
      { id: 'update_row', label: 'Update Row', fields: [{ key: 'sheet', label: 'Sheet', placeholder: 'Sheet1' }, { key: 'row', label: 'Row', placeholder: '{{row_id}}' }] },
    ],
  },
  { id: 'webhook', name: 'Webhook', color: '#6366F1', emoji: '🔗',
    triggers: [{ id: 'incoming', label: 'Incoming Webhook' }],
    actions: [{ id: 'outgoing', label: 'Send Webhook', fields: [{ key: 'url', label: 'URL', placeholder: 'https://api.example.com/hook' }, { key: 'method', label: 'Method', placeholder: 'POST' }] }],
  },
  { id: 'ai', name: 'AI / OpenHive', color: '#E8604C', emoji: '🤖',
    triggers: [],
    actions: [
      { id: 'generate', label: 'Generate AI Response', fields: [{ key: 'prompt', label: 'Prompt', placeholder: 'Reply helpfully to: {{message}}' }] },
      { id: 'summarize', label: 'Summarize Text', fields: [{ key: 'text', label: 'Text', placeholder: '{{message}}' }] },
      { id: 'translate', label: 'Translate Text', fields: [{ key: 'text', label: 'Text', placeholder: '{{message}}' }, { key: 'lang', label: 'Target Language', placeholder: 'Spanish' }] },
      { id: 'sentiment', label: 'Analyze Sentiment' },
    ],
  },
  { id: 'schedule', name: 'Schedule', color: '#F59E0B', emoji: '⏰',
    triggers: [
      { id: 'cron', label: 'Every X minutes', fields: [{ key: 'interval', label: 'Minutes', placeholder: '15' }] },
      { id: 'daily', label: 'Daily at time', fields: [{ key: 'time', label: 'Time', placeholder: '09:00' }] },
      { id: 'weekly', label: 'Weekly on day', fields: [{ key: 'day', label: 'Day', placeholder: 'Monday' }, { key: 'time', label: 'Time', placeholder: '09:00' }] },
    ],
    actions: [{ id: 'delay', label: 'Wait / Delay', fields: [{ key: 'seconds', label: 'Seconds', placeholder: '30' }] }],
  },
  { id: 'logic', name: 'Logic', color: '#8B5CF6', emoji: '🔀',
    triggers: [],
    actions: [{ id: 'if_else', label: 'If / Else Condition', fields: [{ key: 'condition', label: 'Condition', placeholder: 'sentiment == negative' }] }],
  },
];

export const botTemplates = [
  { name: 'Customer Support Bot', desc: 'AI-powered WhatsApp support with sentiment analysis', emoji: '🤖', avatar: '🤖',
    nodes: [
      { id: 't1', type: 'trigger' as const, platformId: 'whatsapp', eventId: 'msg_received', config: {}, position: { x: 60, y: 40 } },
      { id: 't2', type: 'ai_process' as const, platformId: 'ai', eventId: 'sentiment', config: {}, position: { x: 60, y: 160 } },
      { id: 't3', type: 'action' as const, platformId: 'ai', eventId: 'generate', config: { prompt: 'Reply helpfully to: {{message}}' }, position: { x: 60, y: 280 } },
      { id: 't4', type: 'action' as const, platformId: 'whatsapp', eventId: 'send_msg', config: { message: '{{ai_response}}' }, position: { x: 60, y: 400 } },
    ],
    connections: [{ from: 't1', to: 't2' }, { from: 't2', to: 't3' }, { from: 't3', to: 't4' }],
  },
  { name: 'Lead Generation Bot', desc: 'Capture Instagram DMs and save to Google Sheets', emoji: '📸', avatar: '📸',
    nodes: [
      { id: 't1', type: 'trigger' as const, platformId: 'instagram', eventId: 'dm_received', config: {}, position: { x: 60, y: 40 } },
      { id: 't2', type: 'action' as const, platformId: 'sheets', eventId: 'add_row', config: { sheet: 'Leads', data: '{{sender}}, {{message}}' }, position: { x: 60, y: 160 } },
      { id: 't3', type: 'action' as const, platformId: 'instagram', eventId: 'reply_dm', config: { message: 'Thanks! We\'ll be in touch 🙌' }, position: { x: 60, y: 280 } },
    ],
    connections: [{ from: 't1', to: 't2' }, { from: 't2', to: 't3' }],
  },
  { name: 'Social Media Scheduler', desc: 'AI generates and posts content daily', emoji: '✍️', avatar: '✍️',
    nodes: [
      { id: 't1', type: 'trigger' as const, platformId: 'schedule', eventId: 'daily', config: { time: '09:00' }, position: { x: 60, y: 40 } },
      { id: 't2', type: 'ai_process' as const, platformId: 'ai', eventId: 'generate', config: { prompt: 'Write engaging social media post about {{topic}}' }, position: { x: 60, y: 160 } },
      { id: 't3', type: 'action' as const, platformId: 'instagram', eventId: 'post', config: { caption: '{{ai_response}}' }, position: { x: 60, y: 280 } },
    ],
    connections: [{ from: 't1', to: 't2' }, { from: 't2', to: 't3' }],
  },
  { name: 'Discord Welcome Bot', desc: 'Welcome new members and assign roles', emoji: '🎮', avatar: '🎮',
    nodes: [
      { id: 't1', type: 'trigger' as const, platformId: 'discord', eventId: 'join', config: {}, position: { x: 60, y: 40 } },
      { id: 't2', type: 'action' as const, platformId: 'discord', eventId: 'send', config: { message: 'Welcome {{user}}! 🎉' }, position: { x: 60, y: 160 } },
      { id: 't3', type: 'action' as const, platformId: 'discord', eventId: 'role', config: { role: 'New Member' }, position: { x: 60, y: 280 } },
    ],
    connections: [{ from: 't1', to: 't2' }, { from: 't2', to: 't3' }],
  },
  { name: 'Email Auto-Responder', desc: 'AI reads and responds to emails', emoji: '📧', avatar: '📧',
    nodes: [
      { id: 't1', type: 'trigger' as const, platformId: 'email', eventId: 'received', config: {}, position: { x: 60, y: 40 } },
      { id: 't2', type: 'ai_process' as const, platformId: 'ai', eventId: 'summarize', config: { text: '{{email_body}}' }, position: { x: 60, y: 160 } },
      { id: 't3', type: 'action' as const, platformId: 'ai', eventId: 'generate', config: { prompt: 'Draft a professional reply to: {{summary}}' }, position: { x: 60, y: 280 } },
      { id: 't4', type: 'action' as const, platformId: 'email', eventId: 'send', config: { to: '{{sender}}', subject: 'Re: {{subject}}', body: '{{ai_response}}' }, position: { x: 60, y: 400 } },
    ],
    connections: [{ from: 't1', to: 't2' }, { from: 't2', to: 't3' }, { from: 't3', to: 't4' }],
  },
  { name: 'Multi-Channel Broadcast', desc: 'Send announcements across all channels', emoji: '📢', avatar: '📢',
    nodes: [
      { id: 't1', type: 'trigger' as const, platformId: 'webhook', eventId: 'incoming', config: {}, position: { x: 60, y: 40 } },
      { id: 't2', type: 'action' as const, platformId: 'whatsapp', eventId: 'send_template', config: {}, position: { x: 60, y: 160 } },
      { id: 't3', type: 'action' as const, platformId: 'discord', eventId: 'send', config: {}, position: { x: 60, y: 280 } },
      { id: 't4', type: 'action' as const, platformId: 'email', eventId: 'send', config: {}, position: { x: 60, y: 400 } },
    ],
    connections: [{ from: 't1', to: 't2' }, { from: 't2', to: 't3' }, { from: 't3', to: 't4' }],
  },
];

export const getPlatform = (id: string) => platforms.find(p => p.id === id);

export const getEventLabel = (platformId: string, eventId: string, type: 'trigger' | 'action' | 'condition' | 'delay' | 'ai_process') => {
  const p = getPlatform(platformId);
  if (!p) return eventId;
  const list = type === 'trigger' ? p.triggers : p.actions;
  return list.find(e => e.id === eventId)?.label || eventId;
};

export const getNodeColor = (type: string, isDark: boolean) => {
  const colors: Record<string, { bg: string; border: string; text: string }> = {
    trigger: isDark
      ? { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400' }
      : { bg: 'bg-amber-50', border: 'border-amber-300', text: 'text-amber-700' },
    action: isDark
      ? { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-400' }
      : { bg: 'bg-blue-50', border: 'border-blue-300', text: 'text-blue-700' },
    condition: isDark
      ? { bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-400' }
      : { bg: 'bg-purple-50', border: 'border-purple-300', text: 'text-purple-700' },
    delay: isDark
      ? { bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-400' }
      : { bg: 'bg-orange-50', border: 'border-orange-300', text: 'text-orange-700' },
    ai_process: isDark
      ? { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400' }
      : { bg: 'bg-emerald-50', border: 'border-emerald-300', text: 'text-emerald-700' },
  };
  return colors[type] || colors.action;
};

export const nodeTypeLabels: Record<string, { label: string; icon: string }> = {
  trigger: { label: 'Trigger', icon: '⚡' },
  condition: { label: 'Condition', icon: '🔀' },
  action: { label: 'Action', icon: '▶' },
  delay: { label: 'Delay', icon: '⏱' },
  ai_process: { label: 'AI Process', icon: '🤖' },
};

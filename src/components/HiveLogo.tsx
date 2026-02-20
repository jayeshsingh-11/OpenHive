import { useState, useEffect } from 'react';

export function HiveLogo({ className = "w-8 h-8" }: { className?: string }) {
  const [isBlinking, setIsBlinking] = useState(false);
  const [wingPhase, setWingPhase] = useState(0);
  const [headTilt, setHeadTilt] = useState(0); // -1 left, 0 center, 1 right
  const [legPhase, setLegPhase] = useState(0); // 0 rest, 1 left up, 2 right up

  // Blink
  useEffect(() => {
    const schedule = (): ReturnType<typeof setTimeout> => {
      const delay = 2000 + Math.random() * 500;
      return setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 150);
        timerId = schedule();
      }, delay);
    };
    let timerId = schedule();
    return () => clearTimeout(timerId);
  }, []);

  // Wing flaps
  useEffect(() => {
    const scheduleFlap = (): ReturnType<typeof setTimeout> => {
      const delay = 2000 + Math.random() * 500;
      return setTimeout(() => {
        let flap = 0;
        const flapInterval = setInterval(() => {
          flap++;
          setWingPhase(flap % 2 === 1 ? 1 : 0);
          if (flap >= 6) { clearInterval(flapInterval); setWingPhase(0); }
        }, 120);
        timerId = scheduleFlap();
      }, delay);
    };
    let timerId = scheduleFlap();
    return () => clearTimeout(timerId);
  }, []);

  // Head tilt — tilt left or right every 2-5s
  useEffect(() => {
    const schedule = (): ReturnType<typeof setTimeout> => {
      const delay = 2000 + Math.random() * 500;
      return setTimeout(() => {
        const direction = Math.random() > 0.5 ? 1 : -1;
        setHeadTilt(direction);
        setTimeout(() => setHeadTilt(0), 600 + Math.random() * 400);
        timerId = schedule();
      }, delay);
    };
    let timerId = schedule();
    return () => clearTimeout(timerId);
  }, []);

  // Leg tap — alternate feet every 1.5-3s
  useEffect(() => {
    const schedule = (): ReturnType<typeof setTimeout> => {
      const delay = 2000 + Math.random() * 500;
      return setTimeout(() => {
        const foot = Math.random() > 0.5 ? 1 : 2;
        setLegPhase(foot);
        setTimeout(() => setLegPhase(0), 250);
        timerId = schedule();
      }, delay);
    };
    let timerId = schedule();
    return () => clearTimeout(timerId);
  }, []);

  // Wing positions
  const leftWing = wingPhase === 0
    ? { cx: 22, cy: 55, rx: 10, ry: 16, rotate: -10 }
    : { cx: 18, cy: 45, rx: 12, ry: 14, rotate: -35 };
  const rightWing = wingPhase === 0
    ? { cx: 78, cy: 55, rx: 10, ry: 16, rotate: 10 }
    : { cx: 82, cy: 45, rx: 12, ry: 14, rotate: 35 };

  // Head tilt angle
  const headAngle = headTilt * 8;

  // Leg positions
  const leftFoot = { cy: legPhase === 1 ? 82 : 86, rx: 8, ry: legPhase === 1 ? 3 : 4 };
  const rightFoot = { cy: legPhase === 2 ? 82 : 86, rx: 8, ry: legPhase === 2 ? 3 : 4 };

  const t = 'all 0.15s ease-in-out';

  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Left Wing */}
      <ellipse cx={leftWing.cx} cy={leftWing.cy} rx={leftWing.rx} ry={leftWing.ry}
        fill="#D4503D" transform={`rotate(${leftWing.rotate} ${leftWing.cx} ${leftWing.cy})`} style={{ transition: t }} />
      {/* Right Wing */}
      <ellipse cx={rightWing.cx} cy={rightWing.cy} rx={rightWing.rx} ry={rightWing.ry}
        fill="#D4503D" transform={`rotate(${rightWing.rotate} ${rightWing.cx} ${rightWing.cy})`} style={{ transition: t }} />

      {/* Body */}
      <circle cx="50" cy="55" r="32" fill="#E8604C" />
      <ellipse cx="50" cy="62" rx="20" ry="16" fill="#F2816F" opacity="0.5" />

      {/* Head group — tilts */}
      <g style={{ transition: t, transformOrigin: '50px 40px', transform: `rotate(${headAngle}deg)` }}>
        <circle cx="50" cy="32" r="22" fill="#E8604C" />
        
        {/* Antennae */}
        <circle cx="42" cy="12" r="5" fill="#E8604C" />
        <circle cx="42" cy="12" r="3" fill="#D4503D" />
        <line x1="42" y1="17" x2="44" y2="24" stroke="#E8604C" strokeWidth="3" strokeLinecap="round" />
        <circle cx="58" cy="12" r="5" fill="#E8604C" />
        <circle cx="58" cy="12" r="3" fill="#D4503D" />
        <line x1="58" y1="17" x2="56" y2="24" stroke="#E8604C" strokeWidth="3" strokeLinecap="round" />
        
        {/* Eyes */}
        {isBlinking ? (
          <>
            <line x1="37" y1="30" x2="47" y2="30" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <line x1="53" y1="30" x2="63" y2="30" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="42" cy="30" r="5" fill="white" />
            <circle cx="58" cy="30" r="5" fill="white" />
            <circle cx="43" cy="30" r="2.5" fill="#1A1A1A" />
            <circle cx="59" cy="30" r="2.5" fill="#1A1A1A" />
            <circle cx="44" cy="29" r="1" fill="white" />
            <circle cx="60" cy="29" r="1" fill="white" />
          </>
        )}
        
        {/* Smile */}
        <path d="M 45 37 Q 50 42 55 37" stroke="#D4503D" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>

      {/* Feet — tap independently */}
      <ellipse cx="40" cy={leftFoot.cy} rx={leftFoot.rx} ry={leftFoot.ry} fill="#D4503D" style={{ transition: t }} />
      <ellipse cx="60" cy={rightFoot.cy} rx={rightFoot.rx} ry={rightFoot.ry} fill="#D4503D" style={{ transition: t }} />
    </svg>
  );
}

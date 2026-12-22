/**
 * Level 1 NPC definitions with distinct personalities, club ties,
 * bluff/LARP encounters, and progress-reactive dialogue tiers.
 */
export const LEVEL1_NPCS = [
  {
    id: 'rhea',
    name: 'Rhea',
    role: 'Web Dev Club President',
    archetype: 'Club President',
    domainId: 'webDevelopment',
    locationId: 'webdev_club',
    x: 340,
    y: 778,
    palette: { shirt: '#2563eb', pants: '#0f172a', hair: '#1e1b4b', trim: '#38bdf8', badge: true },
    bluff: {
      id: 'bluff_rhea_html',
      prompt: 'Claim: "I already ship full React apps"',
      skillCheck: { domainId: 'webDevelopment', skillId: 'javascript', min: 25 },
      successLine: 'Huh, you actually know your stuff! Respect. Keep shipping real work.',
      failLine: 'Wait... you just said HTML is a programming language and froze. Cute LARP. Start with Mission 1.'
    },
    dialogue: {
      intro: 'You are joining the Web Development Club? Do you even know HTML, or are you just here for the stickers?',
      learning: 'Okay, you are actually learning. Your code is cleaner than half the sophomores here.',
      project: 'That is impressive. Deploying a real project puts you ahead of every talker on campus. You might be ready for the Auditorium competition!',
      legend: 'College Legend! Everyone wants you reviewing their PRs now.'
    }
  },
  {
    id: 'aarav',
    name: 'Aarav',
    role: 'Helpful Senior · Library & Lab',
    archetype: 'Helpful Senior',
    domainId: 'webDevelopment',
    locationId: 'library',
    x: 560,
    y: 410,
    palette: { shirt: '#0d9488', pants: '#334155', hair: '#27272a', trim: '#99f6e4' },
    helpTask: {
      id: 'help_aarav_notes',
      label: 'Help organize study notes (+5 Aura, +5 Rep)',
      aura: 5,
      reputation: 5,
      reply: 'Life-saver! Sharing good notes earns real trust on this campus.'
    },
    dialogue: {
      intro: 'Pro tip: everyone pretends to be cracked in Week 1. Quietly master one skill at a time and you will pass them all.',
      learning: 'I saw your commits on the noticeboard. Keep stacking small wins!',
      project: 'One shipped project beats ten buzzwords. Check Prof. Menon at the Auditorium once your Aura hits 100.',
      legend: 'You actually lived up to the hype. Rare on this campus.'
    }
  },
  {
    id: 'kabir',
    name: 'Kabir',
    role: 'Robotics Club Lead',
    archetype: 'Club President',
    domainId: 'robotics',
    locationId: 'robotics_club',
    x: 340,
    y: 1178,
    palette: { shirt: '#ea580c', pants: '#1f2937', hair: '#111827', trim: '#fdba74', badge: true, broad: true },
    bluff: {
      id: 'bluff_kabir_arduino',
      prompt: 'Claim: "I built autonomous drones in school"',
      skillCheck: { domainId: 'robotics', skillId: 'arduino', min: 25 },
      successLine: 'Nice! Finally someone who can explain PWM without sweating.',
      failLine: 'Then why did you try to plug an LED directly into 9V with no resistor? Go back to fundamentals.'
    },
    dialogue: {
      intro: 'Robotics is not just gluing motors together. Do you know Ohm’s law, or are you about to fry my Arduino?',
      learning: 'Clean breadboard wiring! No magic smoke released today.',
      project: 'Your autonomous bot passed the hallway test. Keep pushing — nationals will be ten times tougher.',
      legend: 'Word travels fast. Even the faculty are showing off your bot!'
    }
  },
  {
    id: 'zara',
    name: 'Zara',
    role: 'Cybersecurity Mentor',
    archetype: 'Club President',
    domainId: 'cybersecurity',
    locationId: 'cyber_club',
    x: 1900,
    y: 778,
    palette: { shirt: '#6d28d9', pants: '#0f172a', hair: '#09090b', trim: '#c4b5fd', badge: true },
    bluff: {
      id: 'bluff_zara_linux',
      prompt: 'Claim: "I live in Kali Linux all day"',
      skillCheck: { domainId: 'cybersecurity', skillId: 'linux', min: 25 },
      successLine: 'Fair enough — you actually know your way around permissions and grep.',
      failLine: 'Sure you do. Quick, what port is SSH? ...Yeah, thought so. Start inside the sandbox.'
    },
    dialogue: {
      intro: 'Everyone wears a black hoodie and calls themselves a hacker. Let us see if you understand packets and ports first.',
      learning: 'Nice work in the simulated terminal. Defense starts with fundamentals.',
      project: 'You caught real flaws in our practice site without breaking anything. Solid white-hat discipline.',
      legend: 'You went from fake hoodie energy to real security instinct.'
    }
  },
  {
    id: 'coach_dev',
    name: 'Coach Dev',
    role: 'Campus Gym Trainer',
    archetype: 'Mentor',
    domainId: 'fitness',
    locationId: 'gym',
    x: 1900,
    y: 1178,
    palette: { shirt: '#16a34a', pants: '#1e293b', hair: '#1c1917', trim: '#86efac', broad: true },
    dialogue: {
      intro: 'Big talk will not lift the bar. Consistency beats ego in this gym every single day.',
      learning: 'Posture is already looking sharper. Keep showing up!',
      project: 'Look at that transformation — real stamina and real discipline.',
      legend: 'Peak campus form. You look like the person you pretended to be on Day 1.'
    }
  },
  {
    id: 'maya',
    name: 'Maya',
    role: 'Sports Captain · Friendly Classmate',
    archetype: 'Friendly Classmate',
    domainId: 'sports',
    locationId: 'sports_ground',
    x: 1120,
    y: 1068,
    palette: { shirt: '#eab308', pants: '#1e3a8a', hair: '#3b1d0c', trim: '#fef08a', badge: true },
    helpTask: {
      id: 'help_maya_cones',
      label: 'Help set up track cones (+5 Aura, +5 Rep)',
      aura: 5,
      reputation: 5,
      reply: 'Appreciate you! Teamwork matters as much as raw speed.'
    },
    dialogue: {
      intro: 'Hey! First week feels intimidating, right? Come run a few drills on the Sports Ground with us.',
      learning: 'Your reflexes are getting seriously quick! Want to try football or basketball next?',
      project: 'You are practically carrying half the college clubs right now. Go crush the finale!',
      legend: 'Our campus champion! Wait till you see the national teams.'
    }
  },
  {
    id: 'nikhil',
    name: 'Nikhil',
    role: 'Arrogant Senior · Campus Rival',
    archetype: 'Arrogant Senior',
    domainId: null,
    locationId: 'canteen',
    x: 1480,
    y: 412,
    palette: { shirt: '#b91c1c', pants: '#111827', hair: '#18181b', trim: '#fca5a5', broad: true },
    bluff: {
      id: 'bluff_nikhil_rival',
      prompt: 'Talk trash: "I will beat you at the Auditorium"',
      skillCheck: { overallMin: 40 },
      successLine: 'Tch... fine, your stats back it up. Do not miss on stage, rookie.',
      failLine: 'Haha! With those skills? Everybody at the Canteen just heard you bluff. Go practice first!'
    },
    dialogue: {
      intro: 'Oh, another freshman acting like a founder at the Canteen. Tell me when you actually finish one mission.',
      learning: 'Okay, maybe you are not completely helpless. Still miles behind me.',
      project: 'Wait... you actually shipped a project? Fine, I will see you at the Auditorium.',
      legend: 'Impossible... you actually walked the walk. Respect, I guess.'
    }
  },
  {
    id: 'prof_menon',
    name: 'Prof. Menon',
    role: 'Faculty Dean · Championship Judge',
    archetype: 'Professor',
    domainId: null,
    locationId: 'auditorium',
    x: 1120,
    y: 656,
    palette: { shirt: '#475569', pants: '#1e293b', hair: '#cbd5e1', trim: '#f5a623', badge: true },
    isFinaleHost: true,
    dialogue: {
      intro: 'Confidence opens the door, student. Competence keeps you in the room. Build real skills across clubs to qualify for the College Championship.',
      learning: 'You are making steady progress. Check the qualification checklist whenever you feel ready.',
      project: 'Strong portfolio! Once Aura reaches 100 and Overall Skill reaches 50, register inside the Auditorium.',
      legend: 'Congratulations, College Legend! You have earned your place at the National Level.'
    }
  }
];

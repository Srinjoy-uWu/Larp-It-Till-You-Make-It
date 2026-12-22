/**
 * Level 2 — National Level data:
 * Defines the 6 National Competition Hub arenas, multi-task interactive
 * gauntlets (every event requires clearing 2–3 mini-tasks via ChallengeOverlay!),
 * and Level 2 achievements.
 */

export const NATIONAL_HUB_SIZE = {
  width: 1440,
  height: 920
};

export const NATIONAL_ACHIEVEMENTS = [
  {
    id: 'l2_national_finalist',
    title: 'National Finalist',
    description: 'Stepped beyond college and competed at the National Level.',
    auraReward: 10,
    tier: 'level2'
  },
  {
    id: 'l2_national_champion',
    title: 'National Champion',
    description: 'Won at least 2 National Level events using demonstrated skills.',
    auraReward: 15,
    tier: 'level2'
  },
  {
    id: 'l2_aura_farmer',
    title: 'AURA FARMER',
    description: 'Started with 0 Aura, 0 Skills, 0 Rep — pretended, learned, built, and became real.',
    auraReward: 25,
    tier: 'finale'
  }
];

export const NATIONAL_ARENAS = [
  {
    id: 'hackathon',
    name: 'National Hackathon',
    subtitle: 'REST APIs · Auth · Full-Stack (3 Tasks)',
    domainId: 'webDevelopment',
    x: 290,
    y: 250,
    w: 250,
    h: 130,
    color: '#38bdf8',
    hex: 0x38bdf8,
    mission: {
      id: 'l2_hackathon',
      domainId: 'webDevelopment',
      title: 'National Hackathon: Ship Full-Stack API',
      difficulty: 'National · 3 Tasks',
      lesson: {
        title: 'Production Full-Stack & Auth Checklist',
        bullets: [
          'Always return `401 Unauthorized` when auth tokens are missing or expired.',
          'Use clean semantic HTML and Flexbox layout for production UI.',
          'Separate frontend state from validated server endpoints.'
        ]
      },
      challenge: {
        type: 'multi-step',
        steps: [
          {
            label: 'Auth Design',
            type: 'quiz',
            prompt: 'Task 1/3: A request hits /api/projects with an expired JWT token. What is the safest response?',
            options: [
              { label: 'Return 401 Unauthorized and require re-authentication', correct: true },
              { label: 'Return 200 OK with cached private data', correct: false },
              { label: 'Send the DB password in a response header', correct: false },
              { label: 'Disable auth checks for the demo', correct: false }
            ]
          },
          {
            label: 'UI Structure',
            type: 'html-builder',
            prompt: 'Task 2/3: Assemble the semantic HTML shell for the Hackathon results card.',
            templateLines: [
              { slot: 0, before: '', after: 'Live API Dashboard', end: '</h1>', options: ['<h1>', '<p>', '<br>'], answer: '<h1>' },
              { slot: 1, before: '', after: 'Status: 200 OK', end: '</p>', options: ['<p>', '<div>', '<span>'], answer: '<p>' },
              { slot: 2, before: '', after: 'Deploy App', end: '</button>', options: ['<button>', '<a>', '<input>'], answer: '<button>' }
            ]
          },
          {
            label: 'Deploy Pipeline',
            type: 'quiz',
            prompt: 'Task 3/3: Before merging your hackathon build into main for Render deployment, what must pass?',
            options: [
              { label: 'Clean production build (npm run build) with zero errors and working core flow', correct: true },
              { label: 'Force-push directly to main without testing', correct: false },
              { label: 'Commit your .env secret keys to GitHub', correct: false },
              { label: 'Delete package-lock.json and hope for the best', correct: false }
            ]
          }
        ]
      },
      rewards: {
        aura: 20,
        reputation: 15,
        skills: [
          { domainId: 'webDevelopment', skillId: 'javascript', amount: 15 },
          { domainId: 'webDevelopment', skillId: 'dom', amount: 10 },
          { domainId: 'webDevelopment', skillId: 'git', amount: 10 }
        ]
      }
    }
  },
  {
    id: 'robotics_arena',
    name: 'Robotics Challenge',
    subtitle: 'Sensors · Motor Control · Autonomy (3 Tasks)',
    domainId: 'robotics',
    x: 1150,
    y: 250,
    w: 250,
    h: 130,
    color: '#fb923c',
    hex: 0xfb923c,
    mission: {
      id: 'l2_robotics',
      domainId: 'robotics',
      title: 'Robotics Challenge: Autonomous Rover',
      difficulty: 'National · 3 Tasks',
      lesson: {
        title: 'Closed-Loop Sensor Fusion',
        bullets: [
          'Combine live sensor feedback (ultrasonic/IR/IMU) with closed-loop motor control.',
          'Use PWM to regulate motor speed smoothly around obstacles.',
          'Always include a fail-safe emergency stop condition.'
        ]
      },
      challenge: {
        type: 'multi-step',
        steps: [
          {
            label: 'Autonomy Logic',
            type: 'quiz',
            prompt: 'Task 1/3: Your rover approaches a moving obstacle. Which control strategy is most reliable?',
            options: [
              { label: 'Continuous sensor polling with closed-loop steering and braking', correct: true },
              { label: 'Hard-code a 2-second forward delay', correct: false },
              { label: 'Remove the sensor to reduce weight', correct: false },
              { label: 'Lock both motors at max voltage permanently', correct: false }
            ]
          },
          {
            label: 'Speed Control',
            type: 'quiz',
            prompt: 'Task 2/3: Which Arduino technique smoothly controls DC motor speed instead of just ON/OFF?',
            options: [
              { label: 'PWM (Pulse Width Modulation) via analogWrite()', correct: true },
              { label: 'Short-circuiting 5V directly to GND', correct: false },
              { label: 'Unplugging the battery mid-run', correct: false },
              { label: 'Calling delay(99999)', correct: false }
            ]
          },
          {
            label: 'Fail-Safe Audit',
            type: 'quiz',
            prompt: 'Task 3/3: A sensor disconnects mid-match. What should your firmware do immediately?',
            options: [
              { label: 'Trigger fail-safe stop and log a sensor-fault warning', correct: true },
              { label: 'Accelerate blindly into the arena wall', correct: false },
              { label: 'Ignore the error and spin randomly', correct: false },
              { label: 'Disable the stop switch', correct: false }
            ]
          }
        ]
      },
      rewards: {
        aura: 20,
        reputation: 15,
        skills: [
          { domainId: 'robotics', skillId: 'sensors', amount: 15 },
          { domainId: 'robotics', skillId: 'circuits', amount: 10 },
          { domainId: 'robotics', skillId: 'arduino', amount: 10 }
        ]
      }
    }
  },
  {
    id: 'cyber_ctf',
    name: 'Cybersecurity CTF',
    subtitle: 'Web Security · Auditing · Defense (3 Tasks)',
    domainId: 'cybersecurity',
    x: 290,
    y: 640,
    w: 250,
    h: 130,
    color: '#a78bfa',
    hex: 0xa78bfa,
    mission: {
      id: 'l2_cyber_ctf',
      domainId: 'cybersecurity',
      title: 'National CTF: Patch & Defend',
      difficulty: 'National · 3 Tasks',
      lesson: {
        title: 'Defensive Web Security',
        bullets: [
          'Use parameterized queries to prevent SQL injection.',
          'Never store plaintext passwords — always hash with salt (bcrypt/argon2).',
          'Apply least-privilege access and validate all inputs server-side.'
        ]
      },
      challenge: {
        type: 'multi-step',
        steps: [
          {
            label: 'SQL Injection Fix',
            type: 'quiz',
            prompt: 'Task 1/3: You find a login query concatenating raw user input into SQL. How do you patch it?',
            options: [
              { label: 'Use parameterized queries / prepared statements', correct: true },
              { label: 'Ask users politely not to type quotes', correct: false },
              { label: 'Convert the SQL query to uppercase', correct: false },
              { label: 'Hide the login button with CSS', correct: false }
            ]
          },
          {
            label: 'Password Hygiene',
            type: 'quiz',
            prompt: 'Task 2/3: How should a production backend store user passwords?',
            options: [
              { label: 'Salted slow cryptographic hash (bcrypt / argon2)', correct: true },
              { label: 'Plaintext in a JSON file', correct: false },
              { label: 'Base64 encoding only', correct: false },
              { label: 'Inside the frontend JavaScript bundle', correct: false }
            ]
          },
          {
            label: 'Incident Response',
            type: 'quiz',
            prompt: 'Task 3/3: A developer accidentally commits an API key to a public repo. What is step #1?',
            options: [
              { label: 'Revoke and rotate the key immediately', correct: true },
              { label: 'Leave it there if the README says "please ignore"', correct: false },
              { label: 'Change the font color in the editor', correct: false },
              { label: 'Wait until the hackathon ends', correct: false }
            ]
          }
        ]
      },
      rewards: {
        aura: 20,
        reputation: 15,
        skills: [
          { domainId: 'cybersecurity', skillId: 'networking', amount: 15 },
          { domainId: 'cybersecurity', skillId: 'encryption', amount: 15 },
          { domainId: 'cybersecurity', skillId: 'linux', amount: 10 }
        ]
      }
    }
  },
  {
    id: 'innovation_expo',
    name: 'Innovation Exhibition',
    subtitle: 'Pitch · Live Demo · Endurance (2 Tasks)',
    domainId: 'fitness',
    x: 1150,
    y: 640,
    w: 250,
    h: 130,
    color: '#4ade80',
    hex: 0x4ade80,
    mission: {
      id: 'l2_innovation_expo',
      domainId: 'fitness',
      title: 'Innovation Expo: Judge Marathon',
      difficulty: 'National · 2 Tasks',
      lesson: {
        title: 'Demo Honesty & Stamina Under Pressure',
        bullets: [
          'Show working prototypes first — never bluff missing features.',
          'Steady stamina and recovery keep debugging sharp during long events.'
        ]
      },
      challenge: {
        type: 'multi-step',
        steps: [
          {
            label: 'Honest Pitch',
            type: 'quiz',
            prompt: 'Task 1/2: A national judge asks about a feature you have not built yet. Best answer?',
            options: [
              { label: 'Admit the gap honestly, show what works now, and explain the roadmap', correct: true },
              { label: 'Bluff that it exists in a secret branch no one can inspect', correct: false },
              { label: 'Restart the laptop and walk away', correct: false },
              { label: 'Blame the judge for asking', correct: false }
            ]
          },
          {
            label: 'Endurance Check',
            type: 'quiz',
            prompt: 'Task 2/2: After 18 hours of building, how do top teams keep shipping clean code?',
            options: [
              { label: 'Short hydration/stretch breaks and focused task prioritization', correct: true },
              { label: 'Ignoring sleep forever and pushing untested spaghetti code', correct: false },
              { label: 'Deleting all tests to save 2 minutes', correct: false },
              { label: 'Arguing over button colors instead of fixing bugs', correct: false }
            ]
          }
        ]
      },
      rewards: {
        aura: 20,
        reputation: 18,
        skills: [
          { domainId: 'fitness', skillId: 'stamina', amount: 15 },
          { domainId: 'fitness', skillId: 'consistency', amount: 15 }
        ]
      }
    }
  },
  {
    id: 'sports_champs',
    name: 'National Sports',
    subtitle: 'Reflexes · Pacing · Coordination (2 Tasks)',
    domainId: 'sports',
    x: 720,
    y: 740,
    w: 260,
    h: 110,
    color: '#facc15',
    hex: 0xfacc15,
    mission: {
      id: 'l2_sports',
      domainId: 'sports',
      title: 'National Sports: Peak Consistency',
      difficulty: 'National · 2 Tasks',
      lesson: {
        title: 'Pacing & Reaction Consistency',
        bullets: [
          'Warm up mobility before high-intensity sprints.',
          'Control breathing and pacing for strong finishes.'
        ]
      },
      challenge: {
        type: 'multi-step',
        steps: [
          {
            label: 'Race Strategy',
            type: 'quiz',
            prompt: 'Task 1/2: In the final lap of the national relay, what separates champions?',
            options: [
              { label: 'Controlled pacing, clean handoff coordination, and calm focus', correct: true },
              { label: 'Sprinting blindly from meter one with zero warmup', correct: false },
              { label: 'Skipping coordination practice completely', correct: false },
              { label: 'Flexing for the camera before crossing the line', correct: false }
            ]
          },
          {
            label: 'Recovery',
            type: 'quiz',
            prompt: 'Task 2/2: How do athletes sustain peak reflexes across back-to-back heats?',
            options: [
              { label: 'Dynamic mobility, hydration, and steady breathing between heats', correct: true },
              { label: 'Locking knees and holding breath until the whistle', correct: false },
              { label: 'Skipping cooldown completely', correct: false },
              { label: 'Checking social media aura scores mid-race', correct: false }
            ]
          }
        ]
      },
      rewards: {
        aura: 18,
        reputation: 14,
        skills: [
          { domainId: 'sports', skillId: 'running', amount: 15 },
          { domainId: 'sports', skillId: 'reflexes', amount: 12 },
          { domainId: 'sports', skillId: 'coordination', amount: 12 }
        ]
      }
    }
  },
  {
    id: 'finale_stage',
    name: 'AURA FARMER STAGE',
    subtitle: 'Win 2+ National Events to Ascend',
    isFinale: true,
    x: 720,
    y: 190,
    w: 310,
    h: 130,
    color: '#f5a623',
    hex: 0xf5a623
  }
];

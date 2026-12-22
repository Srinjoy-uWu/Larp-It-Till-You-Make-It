/**
 * Level 2 — National Level data:
 * Defines the 6 National Competition Hub arenas, interactive challenges
 * (rendered via the shared ChallengeOverlay), and Level 2 achievements.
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
    subtitle: 'REST APIs · Auth · Full-Stack',
    domainId: 'webDevelopment',
    x: 290,
    y: 250,
    w: 250,
    h: 130,
    color: '#38bdf8',
    hex: 0x38bdf8,
    minSkillNote: 'Skill + Projects determine your rank (Aura alone won\'t save you).',
    mission: {
      id: 'l2_hackathon',
      domainId: 'webDevelopment',
      title: 'National Hackathon: Ship Full-Stack API',
      difficulty: 'National',
      lesson: {
        title: 'REST APIs, Auth & Production Deployment',
        summary: 'Secure endpoints validate tokens server-side, return proper HTTP status codes (200/201/401/404), and never expose secrets or raw passwords.',
        tips: [
          'Use bcrypt/argon2 hashing + JWT or session cookies for authentication.',
          'Return 401 Unauthorized when credentials or tokens are missing/invalid.',
          'Separate client UI from server validation and database access.'
        ]
      },
      challenge: {
        type: 'quiz',
        prompt: 'Your National Hackathon app has a protected /api/projects route. A request arrives with an expired auth token. What is the safest response?',
        options: [
          { label: 'Return 401 Unauthorized and require re-authentication', correct: true },
          { label: 'Return 200 OK with cached project data so the demo looks smooth', correct: false },
          { label: 'Send the database password in a header so the client retries', correct: false },
          { label: 'Ignore tokens during production demos', correct: false }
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
    subtitle: 'Sensors · Motor Control · Autonomy',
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
      title: 'Robotics Challenge: Autonomous Obstacle Avoidance',
      difficulty: 'National',
      lesson: {
        title: 'Closed-Loop Sensor Fusion',
        summary: 'Autonomous robots combine sensor feedback (ultrasonic/IR/IMU) with motor control loops to adapt in real time instead of running blind timers.',
        tips: [
          'Filter noisy sensor readings before commanding actuators.',
          'Use PWM to regulate motor speed smoothly around turns.',
          'Always include a fail-safe stop condition.'
        ]
      },
      challenge: {
        type: 'quiz',
        prompt: 'Your autonomous rover approaches a moving obstacle inside the national arena. Which control strategy is most reliable?',
        options: [
          { label: 'Continuous sensor polling with closed-loop steering and braking', correct: true },
          { label: 'Hard-code a 2-second forward delay and hope it moved', correct: false },
          { label: 'Remove the sensor to reduce weight', correct: false },
          { label: 'Run both motors at max voltage permanently', correct: false }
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
    subtitle: 'Web Security · Auditing · Defense',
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
      title: 'National CTF: Patch Web Vulnerabilities',
      difficulty: 'National',
      lesson: {
        title: 'Defensive Web Security',
        summary: 'Parameterized queries block SQL injection, escaping/CSP blocks XSS, and least-privilege access minimizes blast radius during audits.',
        tips: [
          'Never concatenate untrusted user input directly into SQL or HTML.',
          'Enforce HTTPS, secure cookies, and rate limiting on logins.',
          'Log security events without leaking sensitive tokens.'
        ]
      },
      challenge: {
        type: 'quiz',
        prompt: 'During the National CTF audit, you find a login query built by concatenating raw user input into SQL. What is the proper fix?',
        options: [
          { label: 'Use parameterized queries / prepared statements', correct: true },
          { label: 'Ask users politely not to type quotes', correct: false },
          { label: 'Convert the SQL string to uppercase', correct: false },
          { label: 'Hide the login button with CSS', correct: false }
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
    subtitle: 'Pitch Projects · Live Demo · Endurance',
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
      title: 'Innovation Exhibition: Survive the Judge Marathon',
      difficulty: 'National',
      lesson: {
        title: 'Real Projects & Stamina Under Pressure',
        summary: 'National judges respect working prototypes, clear honest tradeoffs, and teams with the stamina to debug live without panicking.',
        tips: [
          'Demo the working core flow first, not slides.',
          'Own what you haven\'t built yet instead of bluffing.',
          'Consistency and recovery keep your mind sharp on stage.'
        ]
      },
      challenge: {
        type: 'quiz',
        prompt: 'A national judge asks about a feature your project does not support yet. What wins the most real respect?',
        options: [
          { label: 'Admit the gap honestly, show what works now, and explain the roadmap', correct: true },
          { label: 'Bluff that it works in a hidden branch no one can see', correct: false },
          { label: 'Restart the entire demo and change the subject', correct: false },
          { label: 'Claim the judge misunderstood software engineering', correct: false }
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
    subtitle: 'Reflexes · Endurance · Coordination',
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
      title: 'National Sports: Peak Consistency Sprint',
      difficulty: 'National',
      lesson: {
        title: 'Pacing & Reaction Consistency',
        summary: 'Championship athletes balance explosive reflexes with smart pacing and coordinated recovery.',
        tips: [
          'Warm up mobility before high-intensity sprints.',
          'Maintain steady breathing and rhythm under pressure.'
        ]
      },
      challenge: {
        type: 'quiz',
        prompt: 'In the final lap of the national relay, what separates champions from burnt-out sprinters?',
        options: [
          { label: 'Controlled pacing, clean handoff coordination, and calm focus', correct: true },
          { label: 'Sprinting blindly at 100% from meter one with no warmup', correct: false },
          { label: 'Skipping coordination practice completely', correct: false },
          { label: 'Flexing for the camera before crossing the line', correct: false }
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

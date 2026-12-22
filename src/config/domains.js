/**
 * Canonical definitions for domains (clubs/disciplines) and their individual skills.
 *
 * IMPORTANT ARCHITECTURE RULE:
 * A domain (e.g. robotics, webDevelopment) is NOT a skill.
 * Each domain contains multiple individually tracked skills.
 *
 * Developer B may extend domains or append advanced skills here after
 * coordinating any schema additions with Developer A.
 */
export const DOMAINS = {
  webDevelopment: {
    id: 'webDevelopment',
    name: 'Web Development',
    clubName: 'Web Development Club',
    color: '#38bdf8',
    description: 'Build websites, interfaces, and real browser applications.',
    skills: {
      html: { id: 'html', name: 'HTML', tier: 1 },
      css: { id: 'css', name: 'CSS', tier: 1 },
      javascript: { id: 'javascript', name: 'JavaScript', tier: 1 },
      dom: { id: 'dom', name: 'DOM Manipulation', tier: 1 },
      responsiveDesign: { id: 'responsiveDesign', name: 'Responsive Design', tier: 1 },
      git: { id: 'git', name: 'Git & GitHub', tier: 1 }
    }
  },
  robotics: {
    id: 'robotics',
    name: 'Robotics',
    clubName: 'Robotics Club',
    color: '#fb923c',
    description: 'Explore electronics, circuits, sensors, and Arduino fundamentals.',
    skills: {
      electronics: { id: 'electronics', name: 'Electronics', tier: 1 },
      voltageCurrent: { id: 'voltageCurrent', name: 'Voltage & Current', tier: 1 },
      circuits: { id: 'circuits', name: 'Circuits', tier: 1 },
      sensors: { id: 'sensors', name: 'Sensors', tier: 1 },
      actuators: { id: 'actuators', name: 'Actuators', tier: 1 },
      arduino: { id: 'arduino', name: 'Arduino', tier: 1 }
    }
  },
  cybersecurity: {
    id: 'cybersecurity',
    name: 'Cybersecurity',
    clubName: 'Cybersecurity Club',
    color: '#a78bfa',
    description: 'Learn networking, Linux basics, password hygiene, and encryption.',
    skills: {
      computerFundamentals: { id: 'computerFundamentals', name: 'Computer Basics', tier: 1 },
      networking: { id: 'networking', name: 'Networking', tier: 1 },
      ipAddresses: { id: 'ipAddresses', name: 'IP Addresses', tier: 1 },
      ports: { id: 'ports', name: 'Ports', tier: 1 },
      linux: { id: 'linux', name: 'Linux', tier: 1 },
      passwordSecurity: { id: 'passwordSecurity', name: 'Password Security', tier: 1 },
      encryption: { id: 'encryption', name: 'Encryption', tier: 1 }
    }
  },
  fitness: {
    id: 'fitness',
    name: 'Fitness',
    clubName: 'Gym',
    color: '#4ade80',
    description: 'Train strength, stamina, mobility, and consistency.',
    skills: {
      strength: { id: 'strength', name: 'Strength', tier: 1 },
      stamina: { id: 'stamina', name: 'Stamina', tier: 1 },
      mobility: { id: 'mobility', name: 'Mobility', tier: 1 },
      consistency: { id: 'consistency', name: 'Consistency', tier: 1 },
      workoutKnowledge: { id: 'workoutKnowledge', name: 'Workout Knowledge', tier: 1 }
    }
  },
  sports: {
    id: 'sports',
    name: 'Sports',
    clubName: 'Sports Ground',
    color: '#facc15',
    description: 'Sharpen running speed, reflexes, and coordination.',
    skills: {
      running: { id: 'running', name: 'Running', tier: 1 },
      reflexes: { id: 'reflexes', name: 'Reflexes', tier: 1 },
      coordination: { id: 'coordination', name: 'Coordination', tier: 1 },
      football: { id: 'football', name: 'Football', tier: 1 },
      basketball: { id: 'basketball', name: 'Basketball', tier: 1 }
    }
  }
};

export const DOMAIN_IDS = Object.keys(DOMAINS);

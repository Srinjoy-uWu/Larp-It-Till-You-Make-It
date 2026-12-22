/**
 * Level 1 data-driven mission catalog (27 missions across all 5 domains).
 * Each mission includes:
 *  - NPC intro, explanation, and learning card
 *  - Interactive challenge spec (8 non-quiz formats supported)
 *  - Individual skill rewards (never awards domain directly!)
 *  - Aura & Reputation rewards aligned with PROGRESSION_CONFIG
 *  - Optional practical project grant
 *  - Progress-reactive NPC pass/retry reactions
 */

export const LEVEL1_MISSIONS = [
  // ═══════════════════════════════════════════════════════════════
  // A. WEB DEVELOPMENT CLUB (6 Missions)
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'l1_web_html',
    domainId: 'webDevelopment',
    npcId: 'rhea',
    title: 'Build Your First HTML Page',
    difficulty: 'Beginner',
    isProject: false,
    intro: 'Rhea slides a sticky note across the desk: "Before you flex full-stack buzzwords, build a clean semantic HTML card."',
    lesson: {
      title: 'Semantic HTML Tags',
      bullets: [
        'Use `<h1>` for the main page heading — one per page.',
        'Use `<p>` for paragraph text and `<button>` for interactive actions.',
        'Always close tags cleanly (`</p>`) and avoid nesting blocks inside `<p>`.'
      ]
    },
    challenge: {
      type: 'html-builder',
      prompt: 'Fix the broken HTML snippet by choosing the right semantic tags for each slot, then check the live preview.',
      templateLines: [
        { slot: 0, before: '', after: 'Portfolio Card', end: '</h1>', options: ['<h1>', '<p>', '<img />', '<br>'], answer: '<h1>' },
        { slot: 1, before: '', after: 'Hi, I actually learned HTML!', end: '</p>', options: ['<div>', '<p>', '<a>', '<style>'], answer: '<p>' },
        { slot: 2, before: '', after: 'Contact Me', end: '</button>', options: ['<span>', '<input>', '<button>', '<head>'], answer: '<button>' }
      ]
    },
    rewards: {
      aura: 5,
      reputation: 5,
      skills: [{ domainId: 'webDevelopment', skillId: 'html', amount: 65 }]
    },
    successLine: 'Clean semantic structure! No div-soup in sight. You actually know HTML now.',
    failLine: 'Close! Check the closing tag at the end of each line and try again.'
  },
  {
    id: 'l1_web_css',
    domainId: 'webDevelopment',
    npcId: 'rhea',
    title: 'Style Your First Webpage',
    difficulty: 'Beginner',
    isProject: false,
    intro: '"Raw HTML looks like 1998. Arrange the Flexbox properties to center this club badge properly."',
    lesson: {
      title: 'Flexbox Centering Essentials',
      bullets: [
        '`display: flex` activates a flexible layout container.',
        '`justify-content: center` aligns items horizontally (main axis).',
        '`align-items: center` aligns items vertically (cross axis).'
      ]
    },
    challenge: {
      type: 'css-arrange',
      prompt: 'Toggle the CSS properties needed to center the glowing card inside the viewport box.',
      previewLabel: 'WEB CLUB CARD',
      options: [
        { prop: 'display', value: 'flex', correct: true },
        { prop: 'justify-content', value: 'center', correct: true },
        { prop: 'align-items', value: 'center', correct: true },
        { prop: 'float', value: 'left', correct: false },
        { prop: 'position', value: 'static', correct: false },
        { prop: 'display', value: 'inline', correct: false }
      ]
    },
    rewards: {
      aura: 5,
      reputation: 5,
      skills: [{ domainId: 'webDevelopment', skillId: 'css', amount: 65 }]
    },
    successLine: 'Centered on the first real try! Half of campus still googles that.',
    failLine: 'Look at the live box preview — you need flex, justify-content, and align-items.'
  },
  {
    id: 'l1_web_js',
    domainId: 'webDevelopment',
    npcId: 'rhea',
    title: 'JavaScript Logic Challenge',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"Time to prove you can think in logic, not memes. Fix the Aura filter function."',
    lesson: {
      title: 'Loops, Conditionals & Return Values',
      bullets: [
        'Use `Array.filter()` or a loop with `>=` to keep matching entries.',
        'Always `return` the computed result from your function.',
        'Off-by-one bugs (`>` vs `>=`) silently drop boundary values.'
      ]
    },
    challenge: {
      type: 'code-fix',
      prompt: 'Select the correct JavaScript line for each missing piece so `qualifiedPlayers(scores)` returns everyone with score `>= 50`.',
      lines: [
        { code: 'function qualifiedPlayers(scores) {', editable: false },
        {
          editable: true,
          options: [
            '  return scores.filter((s) => s >= 50);',
            '  return scores.filter((s) => s < 50);',
            '  return scores.map((s) => s >= 50);'
          ],
          answer: '  return scores.filter((s) => s >= 50);'
        },
        { code: '}', editable: false },
        { code: '// Test: qualifiedPlayers([30, 50, 82]) → [50, 82]', editable: false }
      ]
    },
    rewards: {
      aura: 10,
      reputation: 8,
      skills: [{ domainId: 'webDevelopment', skillId: 'javascript', amount: 65 }]
    },
    successLine: 'Boundary condition handled! `[50, 82]` returned cleanly.',
    failLine: 'Check the test case: `50` must be included, and we want values, not booleans.'
  },
  {
    id: 'l1_web_dom',
    domainId: 'webDevelopment',
    npcId: 'rhea',
    title: 'Manipulate the DOM',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"Connect real DOM APIs to what they do — no guessing."',
    lesson: {
      title: 'Core Browser DOM APIs',
      bullets: [
        '`querySelector` grabs the first matching element from the page.',
        '`addEventListener` reacts when a user clicks or types.',
        '`textContent` safely sets visible text without executing HTML.'
      ]
    },
    challenge: {
      type: 'match-pairs',
      prompt: 'Match each DOM method or property to its real effect.',
      pairs: [
        { left: 'document.querySelector()', right: 'Find first matching element' },
        { left: 'el.addEventListener()', right: 'Listen for clicks or keys' },
        { left: 'el.textContent = ...', right: 'Update text safely' },
        { left: 'el.classList.toggle()', right: 'Switch a CSS class on/off' }
      ]
    },
    rewards: {
      aura: 10,
      reputation: 6,
      skills: [{ domainId: 'webDevelopment', skillId: 'dom', amount: 65 }]
    },
    successLine: 'Now your pages can actually react to users instead of just sitting there!',
    failLine: 'Not quite matched — review the lesson card and pair them up.'
  },
  {
    id: 'l1_web_responsive',
    domainId: 'webDevelopment',
    npcId: 'rhea',
    title: 'Make Your Website Responsive',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"Our club page broke on phones! Match the responsive layout rules to fix every viewport."',
    lesson: {
      title: 'Responsive Web Design',
      bullets: [
        'Use `<meta name="viewport">` so mobile devices scale CSS pixels properly.',
        'Media queries (`@media (max-width: 768px)`) adapt layout per screen width.',
        'Use fluid units like `%`, `rem`, and `grid-template-columns: repeat(auto-fit, ...)`.'
      ]
    },
    challenge: {
      type: 'match-pairs',
      prompt: 'Pair each responsive CSS technique with the problem it solves.',
      pairs: [
        { left: '@media (max-width: 600px)', right: 'Switch to mobile styles' },
        { left: 'max-width: 100%', right: 'Prevent overflowing images' },
        { left: 'flex-wrap: wrap', right: 'Drop items onto a new row' },
        { left: 'clamp(1rem, 2vw, 2rem)', right: 'Fluidly scale font sizes' }
      ]
    },
    rewards: {
      aura: 10,
      reputation: 6,
      skills: [{ domainId: 'webDevelopment', skillId: 'responsiveDesign', amount: 65 }]
    },
    successLine: 'Clean on phones, tablets, and desktops. Zero horizontal scroll!',
    failLine: 'Double-check which rule prevents overflow vs. which switches breakpoints.'
  },
  {
    id: 'l1_web_git_project',
    domainId: 'webDevelopment',
    npcId: 'rhea',
    title: 'Publish Your First Project',
    difficulty: 'Project',
    isProject: true,
    project: {
      id: 'proj_campus_portfolio',
      title: 'Campus Portfolio Site',
      domainId: 'webDevelopment',
      description: 'Responsive HTML/CSS/JS portfolio published via Git workflow.'
    },
    intro: '"Final Web Dev test: ship your Campus Portfolio repository using the right Git commands in order."',
    lesson: {
      title: 'Publishing With Git & GitHub',
      bullets: [
        '`git add .` stages your changed files for the next commit.',
        '`git commit -m "..."` saves a labeled snapshot in local history.',
        '`git push origin feature/portfolio` uploads commits to GitHub.'
      ]
    },
    challenge: {
      type: 'sequence-order',
      prompt: 'Click the Git workflow steps in the exact order to publish your first project.',
      steps: [
        'git init',
        'git add .',
        'git commit -m "feat: publish portfolio"',
        'git push -u origin main'
      ]
    },
    rewards: {
      aura: 15,
      reputation: 12,
      skills: [
        { domainId: 'webDevelopment', skillId: 'git', amount: 75 },
        { domainId: 'webDevelopment', skillId: 'html', amount: 10 },
        { domainId: 'webDevelopment', skillId: 'css', amount: 10 }
      ]
    },
    successLine: 'You actually shipped a real project! Welcome to the builder club.',
    failLine: 'Remember the flow: init → stage (add) → snapshot (commit) → upload (push).'
  },

  // ═══════════════════════════════════════════════════════════════
  // B. ROBOTICS CLUB (6 Missions)
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'l1_rob_components',
    domainId: 'robotics',
    npcId: 'kabir',
    title: 'Identify Electronic Components',
    difficulty: 'Beginner',
    isProject: false,
    intro: 'Kabir dumps a tray of parts on the bench. "Name these four before touching the soldering iron."',
    lesson: {
      title: 'Starter Electronics Kit',
      bullets: [
        'A Resistor limits electric current so LEDs do not burn out.',
        'A Capacitor stores and smooths electrical energy briefly.',
        'An LED emits light when current flows from anode (+) to cathode (-).'
      ]
    },
    challenge: {
      type: 'match-pairs',
      prompt: 'Match each electronic component to its main job.',
      pairs: [
        { left: 'Resistor', right: 'Limit current flow' },
        { left: 'LED', right: 'Emit light (one-way diode)' },
        { left: 'Capacitor', right: 'Store charge & smooth noise' },
        { left: 'Push Button', right: 'Open or close a circuit' }
      ]
    },
    rewards: {
      aura: 5,
      reputation: 5,
      skills: [{ domainId: 'robotics', skillId: 'electronics', amount: 65 }]
    },
    successLine: 'Solid! You will not blow up my component bin today.',
    failLine: 'Mix-up on the bench — check the function of each part.'
  },
  {
    id: 'l1_rob_voltage',
    domainId: 'robotics',
    npcId: 'kabir',
    title: 'Voltage & Current Check',
    difficulty: 'Beginner',
    isProject: false,
    intro: '"Ohm’s law keeps LEDs alive. Dial in the right resistor value for a 5V rail."',
    lesson: {
      title: 'Ohm’s Law: V = I × R',
      bullets: [
        'Voltage (V) pushes charge; Current (I) is the flow rate in Amps.',
        'With a 5V supply and ~2V LED drop, resistor drops 3V.',
        'For 15mA (0.015A): R = 3V / 0.015A ≈ 200Ω → pick ~220Ω!'
      ]
    },
    challenge: {
      type: 'code-fix',
      prompt: 'Pick the safe resistor value and correct Ohm’s Law formula for our 5V LED test.',
      lines: [
        { code: '// Supply = 5V, LED = 2V, Target I = 0.015A', editable: false },
        {
          editable: true,
          options: [
            'const resistorOhms = (5 - 2) / 0.015; // 200Ω -> use 220Ω',
            'const resistorOhms = (5 + 2) * 0.015; // 0.1Ω -> fried LED',
            'const resistorOhms = 0; // direct short circuit'
          ],
          answer: 'const resistorOhms = (5 - 2) / 0.015; // 200Ω -> use 220Ω'
        },
        { code: 'powerOnLED(resistorOhms);', editable: false }
      ]
    },
    rewards: {
      aura: 5,
      reputation: 5,
      skills: [{ domainId: 'robotics', skillId: 'voltageCurrent', amount: 65 }]
    },
    successLine: 'Zero smoke, perfect math. That LED is glowing happy.',
    failLine: 'Use R = (V_supply - V_led) / I so you do not fry the LED.'
  },
  {
    id: 'l1_rob_circuit',
    domainId: 'robotics',
    npcId: 'kabir',
    title: 'Complete the Circuit',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"Wire this breadboard loop in order: Battery → Switch → Resistor → LED → Ground."',
    lesson: {
      title: 'Closed Series Circuit',
      bullets: [
        'Current only flows around a complete closed loop back to Ground.',
        'Always place a current-limiting resistor in series with an LED.',
        'Toggle the switch ON to verify the LED lights up.'
      ]
    },
    challenge: {
      type: 'circuit-puzzle',
      prompt: 'Place each component into its correct slot on the circuit board, then flip Power ON.',
      slots: [
        { id: 'slot-0', label: 'Slot 1 (Control)', answer: 'Switch' },
        { id: 'slot-1', label: 'Slot 2 (Protect)', answer: 'Resistor' },
        { id: 'slot-2', label: 'Slot 3 (Output)', answer: 'LED' }
      ],
      parts: ['LED', 'Switch', 'Resistor']
    },
    rewards: {
      aura: 10,
      reputation: 8,
      skills: [{ domainId: 'robotics', skillId: 'circuits', amount: 70 }]
    },
    successLine: 'Click — boom, bright steady LED! Real circuit intuition right there.',
    failLine: 'Circuit incomplete or out of order. Try Battery → Switch → Resistor → LED → GND.'
  },
  {
    id: 'l1_rob_sensors',
    domainId: 'robotics',
    npcId: 'kabir',
    title: 'Understand Sensors',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"A blind robot just rams walls. Match the right sensor to each real-world job."',
    lesson: {
      title: 'Sensing the Physical World',
      bullets: [
        'Ultrasonic sensors bounce sound waves to measure obstacle distance.',
        'IR line sensors detect dark tape vs. bright floor surfaces.',
        'Photoresistors (LDR) change resistance based on light level.'
      ]
    },
    challenge: {
      type: 'match-pairs',
      prompt: 'Match each robotics sensor to what it detects.',
      pairs: [
        { left: 'Ultrasonic (HC-SR04)', right: 'Distance to obstacles' },
        { left: 'IR Line Sensor', right: 'Black line on white track' },
        { left: 'LDR Photoresistor', right: 'Ambient light intensity' },
        { left: 'DHT11 Sensor', right: 'Temperature & humidity' }
      ]
    },
    rewards: {
      aura: 10,
      reputation: 6,
      skills: [{ domainId: 'robotics', skillId: 'sensors', amount: 65 }]
    },
    successLine: 'Now your robot can actually see its surroundings.',
    failLine: 'Recheck which sensor uses sound waves vs. light vs. temperature.'
  },
  {
    id: 'l1_rob_actuators',
    domainId: 'robotics',
    npcId: 'kabir',
    title: 'Control an LED & Actuators',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"Sensors read the world; actuators move it. Pair the right actuator to each movement."',
    lesson: {
      title: 'Actuators & Motion Control',
      bullets: [
        'DC motors spin continuously for robot wheels.',
        'Servo motors rotate precisely to a target angle (0°–180°).',
        'Stepper motors advance in exact discrete steps.'
      ]
    },
    challenge: {
      type: 'match-pairs',
      prompt: 'Match each actuator or output device to its best use case.',
      pairs: [
        { left: 'Servo Motor', right: 'Move arm to exact 90° angle' },
        { left: 'DC Geared Motor', right: 'Drive wheeled robot forward' },
        { left: 'Stepper Motor', right: 'Precise 3D printer positioning' },
        { left: 'Piezo Buzzer', right: 'Emit alert beep tones' }
      ]
    },
    rewards: {
      aura: 10,
      reputation: 6,
      skills: [{ domainId: 'robotics', skillId: 'actuators', amount: 65 }]
    },
    successLine: 'Clean match! Wheels, arms, and alarms all accounted for.',
    failLine: 'Think about continuous spinning vs. fixed target angles.'
  },
  {
    id: 'l1_rob_arduino_project',
    domainId: 'robotics',
    npcId: 'kabir',
    title: 'Arduino Fundamentals & Basic Robot',
    difficulty: 'Project',
    isProject: true,
    project: {
      id: 'proj_obstacle_bot',
      title: 'Obstacle-Avoiding Mini Bot',
      domainId: 'robotics',
      description: 'Arduino Uno rover using HC-SR04 sensor to avoid walls autonomously.'
    },
    intro: '"Capstone build: complete the Arduino sketch so our mini robot dodges obstacles instead of crashing."',
    lesson: {
      title: 'Arduino `setup()` and `loop()`',
      bullets: [
        '`setup()` runs once at boot to configure pin modes (`OUTPUT` / `INPUT`).',
        '`loop()` repeats forever to read sensors and command motors.',
        '`if (distance < 20)` triggers a turn before impact.'
      ]
    },
    challenge: {
      type: 'code-fix',
      prompt: 'Choose the right lines to finish the obstacle-avoiding Arduino sketch.',
      lines: [
        { code: 'void setup() {', editable: false },
        {
          editable: true,
          options: [
            '  pinMode(LED_PIN, OUTPUT);',
            '  digitalRead(LED_PIN);',
            '  delay(99999);'
          ],
          answer: '  pinMode(LED_PIN, OUTPUT);'
        },
        { code: '}', editable: false },
        { code: 'void loop() {', editable: false },
        { code: '  int dist = readUltrasonic();', editable: false },
        {
          editable: true,
          options: [
            '  if (dist < 20) { turnRight(); } else { moveForward(); }',
            '  if (dist > 20) { crashIntoWall(); }',
            '  while (true) {}'
          ],
          answer: '  if (dist < 20) { turnRight(); } else { moveForward(); }'
        },
        { code: '}', editable: false }
      ]
    },
    rewards: {
      aura: 15,
      reputation: 12,
      skills: [
        { domainId: 'robotics', skillId: 'arduino', amount: 75 },
        { domainId: 'robotics', skillId: 'circuits', amount: 10 },
        { domainId: 'robotics', skillId: 'sensors', amount: 10 }
      ]
    },
    successLine: 'It dodged the wall on the very first run! You built a real robot.',
    failLine: 'Check pinMode configuration in setup() and the `< 20` condition in loop().'
  },

  // ═══════════════════════════════════════════════════════════════
  // C. CYBERSECURITY CLUB (6 Missions)
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'l1_cyber_network',
    domainId: 'cybersecurity',
    npcId: 'zara',
    title: 'Identify Network Components',
    difficulty: 'Beginner',
    isProject: false,
    intro: 'Zara points at the server rack diagram. "Know the hardware before you touch the packets."',
    lesson: {
      title: 'How Campus Networks Work',
      bullets: [
        'A Router directs traffic between separate networks (LAN ↔ Internet).',
        'A Switch connects devices inside the same local network.',
        'A Firewall inspects and blocks unauthorized traffic.'
      ]
    },
    challenge: {
      type: 'match-pairs',
      prompt: 'Match each computer/network component to its responsibility.',
      pairs: [
        { left: 'Router', right: 'Forward packets between networks' },
        { left: 'Switch', right: 'Connect devices inside one LAN' },
        { left: 'Firewall', right: 'Filter & block risky traffic' },
        { left: 'RAM', right: 'Fast temporary working memory' }
      ]
    },
    rewards: {
      aura: 5,
      reputation: 5,
      skills: [
        { domainId: 'cybersecurity', skillId: 'computerFundamentals', amount: 65 },
        { domainId: 'cybersecurity', skillId: 'networking', amount: 60 }
      ]
    },
    successLine: 'Clean network fundamentals. Already ahead of most hoodie-wearers.',
    failLine: 'Check which box connects inside a LAN vs. between networks.'
  },
  {
    id: 'l1_cyber_ip_ports',
    domainId: 'cybersecurity',
    npcId: 'zara',
    title: 'Understand IP Addresses & Ports',
    difficulty: 'Beginner',
    isProject: false,
    intro: '"An IP picks the building; a Port picks the door. Match the default service ports."',
    lesson: {
      title: 'IP Addresses & Well-Known Ports',
      bullets: [
        'Private IPs like `192.168.1.x` only live inside local networks.',
        'Port `80` serves plain HTTP; Port `443` serves encrypted HTTPS.',
        'Port `22` is SSH remote login; Port `53` handles DNS lookups.'
      ]
    },
    challenge: {
      type: 'match-pairs',
      prompt: 'Match each port or IP address to what it represents.',
      pairs: [
        { left: 'Port 443', right: 'HTTPS (encrypted web)' },
        { left: 'Port 22', right: 'SSH (remote terminal)' },
        { left: 'Port 53', right: 'DNS (name lookup)' },
        { left: '127.0.0.1', right: 'Localhost (this machine)' }
      ]
    },
    rewards: {
      aura: 5,
      reputation: 5,
      skills: [
        { domainId: 'cybersecurity', skillId: 'ipAddresses', amount: 65 },
        { domainId: 'cybersecurity', skillId: 'ports', amount: 65 }
      ]
    },
    successLine: 'Spot-on. Port scanning reports will actually make sense now.',
    failLine: 'Double-check SSH (22), DNS (53), HTTPS (443), and loopback (127.0.0.1).'
  },
  {
    id: 'l1_cyber_terminal',
    domainId: 'cybersecurity',
    npcId: 'zara',
    title: 'Navigate a Simulated Terminal',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"Find the hidden clue flag inside our safe sandbox Linux terminal."',
    lesson: {
      title: 'Essential Linux Terminal Commands',
      bullets: [
        '`ls` lists files inside the current directory.',
        '`pwd` prints your current working directory.',
        '`cat <file>` displays the text inside a file.'
      ]
    },
    challenge: {
      type: 'terminal-sim',
      prompt: 'Use `ls` to list files, then `cat note.txt` to read the sandbox flag!',
      files: {
        'readme.txt': 'Welcome to the fictional Campus Cyber Lab! Try `ls` and read `note.txt`.',
        'note.txt': 'FLAG{REAL_LINUX_SKILLS_WIN}',
        'hints.log': 'Hint: type `cat note.txt` to read the file.'
      },
      goalCommand: 'cat note.txt',
      goalContains: 'FLAG{REAL_LINUX_SKILLS_WIN}'
    },
    rewards: {
      aura: 10,
      reputation: 8,
      skills: [{ domainId: 'cybersecurity', skillId: 'linux', amount: 70 }]
    },
    successLine: 'Captured the sandbox flag cleanly using real commands!',
    failLine: 'Run `ls` first, then `cat note.txt` in the terminal.'
  },
  {
    id: 'l1_cyber_passwords',
    domainId: 'cybersecurity',
    npcId: 'zara',
    title: 'Evaluate Password Strength',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"Half the campus still uses `college123`. Audit the bad password and forge a strong one."',
    lesson: {
      title: 'Password Hygiene & Entropy',
      bullets: [
        'Length beats clever substitutions: aim for 12+ characters.',
        'Mix uppercase, lowercase, numbers, and symbols.',
        'Never reuse personal names, years, or dictionary words alone.'
      ]
    },
    challenge: {
      type: 'password-audit',
      prompt: 'Build a strong password hitting ALL 5 security criteria (12+ chars, upper, lower, number, symbol).',
      weakExample: 'rohan2026'
    },
    rewards: {
      aura: 10,
      reputation: 6,
      skills: [{ domainId: 'cybersecurity', skillId: 'passwordSecurity', amount: 70 }]
    },
    successLine: 'Solid entropy! A brute-force script would need centuries on that.',
    failLine: 'Make sure every single criterion checkmark turns green.'
  },
  {
    id: 'l1_cyber_encryption',
    domainId: 'cybersecurity',
    npcId: 'zara',
    title: 'Understand Encryption',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"An old club message was shifted with a Caesar cipher. Slide the shift key until it makes sense."',
    lesson: {
      title: 'Symmetric Shift Ciphers & Real Encryption',
      bullets: [
        'A Caesar cipher shifts each letter by a fixed number (classic learning toy).',
        'Real websites use strong modern encryption like AES and TLS (HTTPS).',
        'Never roll your own cipher for production passwords — use proven hashing!'
      ]
    },
    challenge: {
      type: 'cipher-decoder',
      prompt: 'Decrypt the intercepted club message by finding the exact Caesar shift value.',
      ciphertext: 'OHDUQ UHVSHFW',
      plaintext: 'LEARN RESPECT',
      shift: 3
    },
    rewards: {
      aura: 10,
      reputation: 6,
      skills: [{ domainId: 'cybersecurity', skillId: 'encryption', amount: 70 }]
    },
    successLine: '"LEARN RESPECT" — decoded! Good reminder of what encryption protects.',
    failLine: 'Keep shifting the slider until real English words appear.'
  },
  {
    id: 'l1_cyber_vuln_project',
    domainId: 'cybersecurity',
    npcId: 'zara',
    title: 'Find Vulnerabilities in Safe Website',
    difficulty: 'Project',
    isProject: true,
    project: {
      id: 'proj_security_audit',
      title: 'Campus Demo Site Security Audit',
      domainId: 'cybersecurity',
      description: 'Identified & patched 3 mock vulnerabilities on a safe fictional practice page.'
    },
    intro: '"Audit this completely fictional campus demo page and flag all 3 planted security flaws."',
    lesson: {
      title: 'Spotting Common Beginner Flaws',
      bullets: [
        'Never serve login forms over unencrypted `http://`.',
        'Never leave hardcoded passwords in client-side HTML comments.',
        'Always sanitize user input before inserting it as HTML.'
      ]
    },
    challenge: {
      type: 'vuln-hunter',
      prompt: 'Click the 3 vulnerable items inside this safe fictional mock webpage to report them.',
      items: [
        { id: 'v1', label: 'http://fake-campus.local/login (Plain HTTP Login Form)', vuln: true, reason: 'Unencrypted credentials in transit!' },
        { id: 'v2', label: '<!-- adminPass = "123456" --> (Exposed HTML Comment)', vuln: true, reason: 'Hardcoded secret leaked to every browser!' },
        { id: 'v3', label: '<img alt="Campus Logo" src="logo.png" />', vuln: false },
        { id: 'v4', label: 'el.innerHTML = userInput (Unsanitized XSS Sink)', vuln: true, reason: 'Allows script injection (XSS)!' },
        { id: 'v5', label: '<footer>© 2026 Fake Demo Club</footer>', vuln: false }
      ]
    },
    rewards: {
      aura: 15,
      reputation: 12,
      skills: [
        { domainId: 'cybersecurity', skillId: 'networking', amount: 15 },
        { domainId: 'cybersecurity', skillId: 'passwordSecurity', amount: 10 },
        { domainId: 'cybersecurity', skillId: 'encryption', amount: 10 }
      ]
    },
    successLine: 'All 3 flaws documented responsibly! You earned your white-hat badge.',
    failLine: 'Look carefully for plain HTTP, hardcoded secrets, and innerHTML XSS sinks.'
  },

  // ═══════════════════════════════════════════════════════════════
  // D. FITNESS & GYM (4 Missions)
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'l1_fit_beginner',
    domainId: 'fitness',
    npcId: 'coach_dev',
    title: 'Beginner Workout Challenge',
    difficulty: 'Beginner',
    isProject: false,
    intro: 'Coach Dev tosses you a chalk bag. "Match the lifts to their target muscles, then earn your first set."',
    lesson: {
      title: 'Balanced Beginner Training',
      bullets: [
        'Compound lifts (squats, push-ups, rows) train multiple muscles at once.',
        'Form always beats ego weight to prevent injury.',
        'Progressive overload = tiny, steady increases over weeks.'
      ]
    },
    challenge: {
      type: 'match-pairs',
      prompt: 'Match each foundational exercise to the primary muscle group it trains.',
      pairs: [
        { left: 'Push-Ups', right: 'Chest, shoulders & triceps' },
        { left: 'Bodyweight Squats', right: 'Quads & glutes' },
        { left: 'Rows / Pull-Ups', right: 'Back & biceps' },
        { left: 'Plank Hold', right: 'Core stability' }
      ]
    },
    rewards: {
      aura: 5,
      reputation: 5,
      skills: [
        { domainId: 'fitness', skillId: 'strength', amount: 55 },
        { domainId: 'fitness', skillId: 'workoutKnowledge', amount: 70 }
      ]
    },
    successLine: 'Brain AND brawn. Your posture just leveled up!',
    failLine: 'Check which movement pushes vs. pulls vs. stabilizes your core.'
  },
  {
    id: 'l1_fit_stamina',
    domainId: 'fitness',
    npcId: 'coach_dev',
    title: 'Stamina Challenge',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"Tap your breathing rhythm in the green zone to hit 5 clean cardio reps."',
    lesson: {
      title: 'Pacing & Aerobic Stamina',
      bullets: [
        'Steady breathing prevents early fatigue.',
        'Consistent tempo builds cardiovascular endurance faster than random sprints.'
      ]
    },
    challenge: {
      type: 'timing-meter',
      prompt: 'Hit SPACE or click REP! when the marker passes through the glowing green zone (5 hits).',
      targetHits: 5,
      speed: 1.0,
      zoneWidth: 28,
      actionLabel: 'REP!'
    },
    rewards: {
      aura: 10,
      reputation: 6,
      skills: [{ domainId: 'fitness', skillId: 'stamina', amount: 70 }]
    },
    successLine: 'Five clean reps without gassing out! Real lungs right there.',
    failLine: 'Stay calm and tap right as the bar enters the green zone.'
  },
  {
    id: 'l1_fit_consistency',
    domainId: 'fitness',
    npcId: 'coach_dev',
    title: 'Mobility & Consistency Streak',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"Follow the daily warm-up & mobility sequence to build your streak."',
    lesson: {
      title: 'Consistency & Recovery',
      bullets: [
        'Warming up joints improves range of motion and reduces soreness.',
        'Showing up 4 days a week beats one extreme workout a month.'
      ]
    },
    challenge: {
      type: 'sequence-order',
      prompt: 'Order a safe, effective daily gym session from start to finish.',
      steps: [
        '5-min dynamic warm-up',
        'Compound strength sets',
        'Cardio / conditioning finisher',
        'Cooldown stretching & hydration'
      ]
    },
    rewards: {
      aura: 10,
      reputation: 6,
      skills: [
        { domainId: 'fitness', skillId: 'mobility', amount: 70 },
        { domainId: 'fitness', skillId: 'consistency', amount: 70 }
      ]
    },
    successLine: 'Streak locked in! That is how habits outlast hype.',
    failLine: 'Start with warm-up, then main lifts, then conditioning, then cooldown.'
  },
  {
    id: 'l1_fit_timed',
    domainId: 'fitness',
    npcId: 'coach_dev',
    title: 'Timed Fitness Challenge',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"Lightning round! Hit 6 fast green-zone reps before the buzzer."',
    lesson: {
      title: 'Athletic Focus Under Pressure',
      bullets: [
        'High-rep circuits challenge timing, strength, and stamina together.'
      ]
    },
    challenge: {
      type: 'timing-meter',
      prompt: 'Hit 6 crisp timed reps inside the narrower athletic zone!',
      targetHits: 6,
      speed: 1.35,
      zoneWidth: 22,
      actionLabel: 'PUSH!'
    },
    rewards: {
      aura: 10,
      reputation: 8,
      skills: [
        { domainId: 'fitness', skillId: 'strength', amount: 25 },
        { domainId: 'fitness', skillId: 'stamina', amount: 15 },
        { domainId: 'fitness', skillId: 'consistency', amount: 15 }
      ]
    },
    successLine: 'Crushed the circuit! Your character sprite just got sharper posture.',
    failLine: 'Watch the rhythm and time the center of the zone.'
  },

  // ═══════════════════════════════════════════════════════════════
  // E. SPORTS GROUND (5 Missions)
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'l1_spr_running',
    domainId: 'sports',
    npcId: 'maya',
    title: 'Running Challenge',
    difficulty: 'Beginner',
    isProject: false,
    intro: 'Maya points down the red track lane. "Show me a clean 100m sprint!"',
    lesson: {
      title: 'Explosive Start & Stride Rhythm',
      bullets: [
        'Alternate rapid strides smoothly to build peak velocity.',
        'Relax shoulders and drive your knees forward.'
      ]
    },
    challenge: {
      type: 'sprint-mash',
      prompt: 'Tap RUN! (or press SPACE) quickly to sprint your runner across the 100m finish line before the timer ends!',
      goalTaps: 22,
      seconds: 9
    },
    rewards: {
      aura: 5,
      reputation: 5,
      skills: [{ domainId: 'sports', skillId: 'running', amount: 70 }]
    },
    successLine: 'Whoa, serious pace! You flew down Lane 3!',
    failLine: 'Close! Pump the pace right from the whistle.'
  },
  {
    id: 'l1_spr_reaction',
    domainId: 'sports',
    npcId: 'maya',
    title: 'Reaction Challenge',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"Tap the glowing targets the instant they light up — test those reflexes!"',
    lesson: {
      title: 'Reaction Time Training',
      bullets: [
        'Keep eyes centered on the grid to catch peripheral flashes faster.',
        'Athletic anticipation improves with repeated short drills.'
      ]
    },
    challenge: {
      type: 'reflex-grid',
      prompt: 'Click the highlighted target tile 8 times as fast as you can!',
      targetHits: 8,
      seconds: 12
    },
    rewards: {
      aura: 10,
      reputation: 6,
      skills: [{ domainId: 'sports', skillId: 'reflexes', amount: 70 }]
    },
    successLine: 'Razor-sharp reflexes! Try keeping that energy in the stadium.',
    failLine: 'Stay focused on the center tile so you spot flashes quicker.'
  },
  {
    id: 'l1_spr_football',
    domainId: 'sports',
    npcId: 'maya',
    title: 'Football Challenge',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"Penalty shootout! Strike when the aim bar locks into the open corner past the keeper."',
    lesson: {
      title: 'Placement Over Power',
      bullets: [
        'Shooting low into the corners forces keepers to dive farthest.',
        'Eye on the target, calm follow-through.'
      ]
    },
    challenge: {
      type: 'timing-meter',
      prompt: 'Slot 4 penalty kicks into the corner target zone!',
      targetHits: 4,
      speed: 1.25,
      zoneWidth: 24,
      actionLabel: 'SHOOT!'
    },
    rewards: {
      aura: 10,
      reputation: 6,
      skills: [
        { domainId: 'sports', skillId: 'football', amount: 70 },
        { domainId: 'sports', skillId: 'coordination', amount: 25 }
      ]
    },
    successLine: 'TOP BINS! The sidelines are cheering!',
    failLine: 'Keep calm and strike inside the corner zone.'
  },
  {
    id: 'l1_spr_basketball',
    domainId: 'sports',
    npcId: 'maya',
    title: 'Basketball Challenge',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"Free-throw streak! Release right at the top of the arc."',
    lesson: {
      title: 'Consistent Shooting Release',
      bullets: [
        'Release smoothly at the peak of the jump shot for repeatable arc.'
      ]
    },
    challenge: {
      type: 'timing-meter',
      prompt: 'Drain 4 smooth swishes inside the arc zone!',
      targetHits: 4,
      speed: 1.3,
      zoneWidth: 22,
      actionLabel: 'SWISH!'
    },
    rewards: {
      aura: 10,
      reputation: 6,
      skills: [
        { domainId: 'sports', skillId: 'basketball', amount: 70 },
        { domainId: 'sports', skillId: 'coordination', amount: 25 }
      ]
    },
    successLine: 'Nothing but net! Campus crowd is losing it.',
    failLine: 'Wait for the sweet spot in the green arc window.'
  },
  {
    id: 'l1_spr_coordination',
    domainId: 'sports',
    npcId: 'maya',
    title: 'Coordination Challenge',
    difficulty: 'Intermediate',
    isProject: false,
    intro: '"Watch the footwork cone pattern and repeat it cleanly!"',
    lesson: {
      title: 'Pattern Memory & Footwork',
      bullets: [
        'Chunking a sequence mentally makes fast athletic reactions automatic.'
      ]
    },
    challenge: {
      type: 'pattern-memory',
      prompt: 'Watch the colored cone pattern flash, then repeat the exact sequence (2 rounds).',
      rounds: [3, 4]
    },
    rewards: {
      aura: 10,
      reputation: 8,
      skills: [
        { domainId: 'sports', skillId: 'coordination', amount: 45 },
        { domainId: 'sports', skillId: 'reflexes', amount: 15 }
      ]
    },
    successLine: 'Smooth footwork! You are ready for varsity trials.',
    failLine: 'Watch each flash carefully and tap them back in order.'
  }
];

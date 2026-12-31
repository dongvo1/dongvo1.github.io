'use strict';
// `repo` is a private GitHub repository. The page links it and says that visitors need to ask for access.
// Everything the pages say lives here. Add a project by adding an entry; the tile, menu link and page follow.
const WORK = [
  {
    id: 'nightingale', nav: 'Nightingale', title: 'Nightingale', group: 'Lockheed Martin capstone', tile: 'Fall detection from Wi-Fi signals',
    role: 'Software engineer, Lockheed Martin capstone', when: 'Aug to Dec 2026', team: '5 people',
    lead: 'Detects when someone falls at home, using Wi-Fi signals instead of a camera or a wearable.',
    demo: 'sim',
    nums: [['97%', 'of test falls detected'], ['7.6 s', 'median time to alert'], ['0', 'false alarms in 8 hours of normal activity'], ['$15', 'in parts for a Wi-Fi-only room, hub not included']],
    about: [
      'The detector runs in C on an ESP32, over 51 Wi-Fi subcarriers, with 12 ms of processing time.',
      'It met 48 of the sponsor’s 50 requirements.',
      'Adding a thermal check cut false-alarm trials by 57%.',
    ],
    steps: [
      ['Send', 'One ESP32 board broadcasts 100 small Wi-Fi frames a second across the room.'],
      ['Sense', 'A second ESP32 measures how a moving body disturbs those frames. It compares the motion with a reading of the empty room, so it works in different rooms.'],
      ['Decide', 'The board looks for a sudden spike and then stillness, and makes the call itself. No raw signal leaves the room in normal use.'],
      ['Deliver', 'Events go to a Raspberry Pi over MQTT with TLS 1.3 and a certificate for each board. If the hub is down, the board keeps events and resends them.'],
      ['Confirm', 'A 32 × 24 thermal camera checks that someone is really on the floor. If nobody is, the alert is dropped.'],
      ['Alert', 'The caregiver’s dashboard turns red and shows the room and how long ago it happened.'],
    ],
    notes: [
      ['Only one transmitter per room', 'A second one covered more of the room, but pushed the receiver over its memory limit and lost more frames. We tested it and left it out.'],
      ['Known limits', 'We tested in one room, with two teammates falling onto a mat. Falls well away from the line between the boards can be missed, and lying down on purpose can still set it off.'],
    ],
    stack: 'C, ESP-IDF, FreeRTOS, Python, FastAPI, SQLite, MQTT, Raspberry Pi', links: [],
  },
  {
    id: 'transtar', nav: 'TranStar', title: 'TranStar Aircraft Interiors', group: 'Internship', tile: 'Inventory and cost tracking',
    role: 'Software engineering intern', when: 'May to Aug 2026', team: 'Arlington, TX',
    lead: 'An inventory and cost-tracking system for aircraft interiors, used by employees and managers across the company.',
    demo: 'cabin',
    nums: [['20+ hours', 'of manual updates saved every month']],
    about: [
      'I built it across the full stack, from the database to the web dashboard.',
      'It replaced updating parts and costs by hand in spreadsheets.',
      'The code is private to the company, so there’s no demo here. I’m happy to talk through it.',
    ],
    steps: [
      ['Load', 'A pipeline reads the existing inventory and cost data from CSV files and loads it into Microsoft SQL Server.'],
      ['Store', 'SQL Server holds the parts, material costs and inventory records in one place.'],
      ['Serve', 'REST APIs in C# and .NET let the dashboard read and update those records.'],
      ['Use', 'Employees and managers work from a JavaScript web dashboard.'],
      ['Ship', 'Changes were tested and deployed in containers through Jenkins, with Git, Docker and Kubernetes.'],
    ],
    notes: [], stack: 'C#, .NET, SQL Server, JavaScript, Jenkins, Docker, Kubernetes', links: [],
  },
  {
    id: 'horus', nav: 'HORUS', title: 'HORUS', group: 'TeamUp', tile: 'How AI is changing your degree',
    role: 'Platform & Quality team lead, TeamUp', when: 'May to Aug 2026', team: '31 people, 10 on my squad',
    lead: 'Shows Texas A&M students which skills in their degree AI is changing, course by course.',
    demo: 'video', caption: 'Checking the Computer Science degree',
    nums: [['280+', 'degree programs covered'], ['2,100+', 'courses read from the catalog'], ['27+', 'backend tests from my squad']],
    about: [
      'I led the squad responsible for tests, integration and deployment.',
      'We built the backend tests, the GitHub Actions checks and the DigitalOcean deployment.',
      'I set up a workflow of separate Claude Code agents for planning, building, testing and review.',
    ],
    steps: [
      ['Collect', 'The team scraped more than 2,100 courses from the public Texas A&M catalog.'],
      ['Match', 'Each course is mapped to skills from O*NET, the U.S. Department of Labor’s skill framework.'],
      ['Score', 'A pipeline using the Claude API and the Anthropic Economic Index marks each skill as automating, transforming or untouched.'],
      ['Check', 'My squad’s tests make sure the data has the shape the app expects before a change can merge.'],
      ['Publish', 'The app reads the finished data, so no AI runs while a student is using it.'],
    ],
    notes: [
      ['Three squads, one data format', 'The spec, the pipeline and the app each described the data slightly differently. I listed where they disagreed and set conditions for fixing it before we locked the format.'],
    ],
    stack: 'Next.js, TypeScript, Python, FastAPI, pytest, GitHub Actions, DigitalOcean', links: [['Use the live site', 'https://horus.teamup.org/']], repo: 'teamup-org/HORUS',
  },
  {
    id: 'recode', nav: 'ReCode', title: 'ReCode', group: 'Chrome extension', tile: 'Practice without seeing old answers',
    role: 'Personal project', when: 'On the Chrome Web Store', team: '',
    lead: 'Hides your old LeetCode and NeetCode answers so you can solve the problem again.',
    demo: 'video', caption: 'Hide, reveal, start fresh and restore, in a simplified editor',
    nums: [],
    about: [
      'Reopening a solved problem usually shows your old code straight away. ReCode blurs it before the page appears.',
      'One click saves your old answer and gives you the starter code back.',
      'Everything stays in your browser, with no account and no server.',
    ],
    steps: [
      ['Blur first', 'The blur is on before any script runs and comes off only when it’s safe, so a slow page can’t flash the answer.'],
      ['Save', 'Your code is stored for each problem and language. Each save is read back and checked before the editor is touched.'],
      ['Reset', 'Start fresh puts the site’s own starter code back in the editor.'],
      ['Restore', 'Any saved version can go back into the editor. New saves never overwrite old ones.'],
    ],
    notes: [
      ['Two sites, two editors', 'LeetCode exposes its editor to the page and NeetCode doesn’t. On NeetCode the extension works through simulated copy and paste, without touching your real clipboard.'],
    ],
    stack: 'JavaScript, Chrome Manifest V3, Monaco editor API',
    links: [['Add it to Chrome', 'https://chromewebstore.google.com/detail/recode-%E2%80%93-hide-previous-so/hehmganikngkojimhbiffchjdkkiohhi']], repo: 'dongvo1/recode',
  },
  {
    id: 'driver', nav: 'Linux Driver', title: 'Linux Multiplier Driver', group: 'Systems project', tile: 'A kernel driver, stress-tested',
    role: 'Personal project', when: 'Runs in QEMU', team: '',
    lead: 'A Linux kernel driver in C for a hardware multiplier on ARM, with a program that tries to break it.',
    demo: 'term',
    nums: [['8,000', 'competing operations, 0 wrong answers'], ['11', 'kinds of bad call, each refused with the right error']],
    about: [
      'Write two 32-bit numbers to /dev/multiplier and read back the 64-bit product.',
      'Tests run in an emulated ARM machine on every push, with the kernel’s own memory and lock checkers on.',
      'Built with Claude Code agents that plan, write, test and review.',
    ],
    steps: [
      ['Open', 'Each program that opens the device gets its own place for a result, so programs never see each other’s answers.'],
      ['Write', 'The driver checks the size and copies the two numbers in from the program’s memory before it takes the lock.'],
      ['Multiply', 'With the lock held, it loads the registers, starts the device and waits for it to finish.'],
      ['Read', 'The product is copied back after the lock is released. Reading twice gives a clear error instead of a stale answer.'],
    ],
    notes: [
      ['Two backends, one path', 'Simulated registers and memory-mapped ones run the same steps, so the simulator exercises what a real device would see.'],
      ['Known limits', 'It hasn’t been tried on a physical board. The register layout is an assumption, because there was no datasheet to follow.'],
    ],
    stack: 'C, Linux 6.8, ARMv7, QEMU, GitHub Actions', links: [], repo: 'dongvo1/linux-multiplier-driver',
  },
  {
    id: 'sharetea', nav: 'ShareTea', title: 'ShareTea point of sale', group: 'Course project', tile: 'Ordering for a bubble tea shop',
    role: 'Full-stack developer', when: 'Jan to May 2026', team: '4 people',
    lead: 'Ordering, checkout and store management for a bubble tea shop, with a screen for each role.',
    demo: 'video', caption: 'Ordering at the kiosk, with sample menu data',
    nums: [['100,000+', 'made-up orders used for testing'], ['35%', 'lower average query time after tuning']],
    about: [
      'I built the Gemini chatbot that answers menu questions.',
      'The kiosk works in four languages and can read the menu aloud.',
      'We built it first as a Java desktop app, then again as a web app.',
    ],
    steps: [
      ['Order', 'Customers build a drink at the kiosk and can ask the assistant for help.'],
      ['Ring up', 'Cashiers sign in and take orders at the counter.'],
      ['Record', 'Each order is one database transaction that locks the stock it uses, so two sales at once can’t corrupt the count.'],
      ['Manage', 'Managers sign in with Google to change the menu, check stock and read reports.'],
    ],
    notes: [], stack: 'React, Node.js, Express, PostgreSQL, Amazon RDS, Gemini API, Java Swing', links: [],
  },
];
const SKILLS = [
  ['Languages', 'Python, C, C++, C#, Java, JavaScript, TypeScript, SQL', ''],
  ['Embedded and systems', 'ESP32, FreeRTOS, ESP-IDF, Linux, Raspberry Pi, MQTT', 'nightingale driver'],
  ['Web', 'React, Next.js, Node.js, FastAPI, .NET', 'horus sharetea transtar'],
  ['Data', 'PostgreSQL, SQL Server, SQLite', 'sharetea transtar nightingale'],
  ['Shipping', 'Docker, Kubernetes, Jenkins, GitHub Actions, AWS', 'transtar horus sharetea'],
  ['AI', 'Claude Code, Claude API, Gemini API', 'horus driver sharetea'],
];

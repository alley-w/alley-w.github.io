/* Project content, shared by the browser (window.AlleyLib) and Node tests (module.exports). */
(function (root, factory) {
  const lib = factory();
  if (typeof module === 'object' && module.exports) module.exports = lib;
  else root.AlleyLib = Object.assign(root.AlleyLib || {}, lib);
})(this, function () {
  'use strict';

  // Copy comes from AlleyOS-Portfolio-Copy.md. Co-op projects use general
  // workflows and abstract diagram labels only: no internal systems or data.
  const PROJECTS = [
    {
      slug: 'config-generator', group: 'coop',
      title: 'Configuration Automation',
      card: 'Adapted a Python script into a Django workflow that validates equipment settings, saves them in a database, and generates configuration outputs.',
      body: ['I built forms for different equipment types and connected them to the existing generation logic. I used the same validated inputs to produce both the configuration and its summary, and added database storage so an engineer could edit saved settings and regenerate both outputs.'],
      steps: [['form', 'Validate settings'], ['db', 'Save to a database'], ['files', 'Generate configuration and summary']],
      tags: ['Python', 'Django', 'Relational database'],
    },
    {
      slug: 'data-platform', group: 'coop',
      title: 'Scheduled Imports & REST APIs',
      card: 'Wrote scheduled imports that detect unchanged inputs and exposed the imported records through searchable REST endpoints.',
      body: ['I used content hashes to check whether an input had changed before importing it. I added regression tests to verify that an invalid update preserved the last successful import. I also built API filters so callers could request the records they needed.'],
      steps: [['compare', 'Check for changes'], ['upload', 'Import and test'], ['api', 'Serve through REST endpoints']],
      tags: ['Python', 'Django', 'REST APIs', 'Regression tests'],
    },
    {
      slug: 'record-reconciliation', group: 'coop',
      title: 'Network Path Validation',
      card: 'Wrote matching rules that normalize identifiers, recognize reversed endpoints, and flag incomplete network paths.',
      body: ['The same connection could appear as A–B in one record and B–A in another. I compared endpoints in both directions and normalized identifier formats before checking the route. I classified incomplete paths separately from endpoint mismatches so the results showed which check had failed.'],
      steps: [['tool', 'Normalize identifiers'], ['compare', 'Match endpoints both ways'], ['flag', 'Classify path issues']],
      tags: ['Python', 'Data matching'],
    },
    {
      slug: 'monitoring-automation', group: 'coop',
      title: 'Network Monitoring Automation',
      card: 'Automated telemetry collection and monitor assignment in SolarWinds with PowerShell, and configured SNMP polling for device metrics.',
      body: ['I wrote PowerShell scripts to collect status and performance metrics from a REST API and save a shared snapshot. Multiple monitors could read the same snapshot without each making a separate API request. I synchronized monitor assignments with the discovered inventory and checked for existing assignments to prevent duplicates. For device-level metrics, I configured SNMP pollers and verified that readings appeared in the dashboards.'],
      steps: [['api', 'Collect a shared snapshot'], ['net', 'Sync monitor assignments'], ['doc', 'Verify in dashboards']],
      tags: ['PowerShell', 'SolarWinds', 'SNMP', 'REST APIs'],
    },
    {
      slug: 'datafest-2026', group: 'hackathon',
      title: 'DataFest 2026 · Healthcare encounter trends',
      short: 'DataFest 2026',
      card: 'Analyzed more than 7.6 million healthcare encounter records with Python, pandas, and NumPy, then trained machine learning models to forecast infectious disease trends.',
      body: ['Our team explored more than 7.6 million healthcare encounter records. I used Python, pandas, and NumPy to examine which diagnoses appeared most frequently and how their monthly patterns changed from 2022 through 2025. Comparing the same months across years gave us a way to look beyond overall totals.', 'I also performed feature engineering and trained Linear Regression and Random Forest models to forecast infectious disease trends and classify higher-risk periods.'],
      tags: ['Python', 'pandas', 'NumPy', 'Machine learning'],
    },
    {
      slug: 'youcode-2026', group: 'hackathon',
      title: 'YouCode 2026 · A decision-support tool for shelter staff',
      short: 'YouCode 2026',
      card: 'A Java backend that assigns a risk category and suggests a next step for staff to review.',
      body: ['I built the Java backend for our hackathon project. It compared staff inputs with a reference dataset, assigned a risk category, and returned a suggested next step for staff to review.'],
      steps: [['form', 'Staff inputs'], ['compare', 'Compare with reference data'], ['flag', 'Risk category and next step']],
      tags: ['Java'],
    },
    {
      slug: 'wellbeeing', group: 'hackathon',
      title: 'WellBeeing · TechTO x Althra Hackathon 2026',
      short: 'WellBeeing',
      repo: 'https://github.com/alley-w/Wellness-AI',
      card: 'A full-stack wellness app for tracking meals, workouts, and health goals, with AI-generated insights.',
      body: ['Built at the TechTO x Althra Hackathon in Vancouver in May 2026. A full-stack wellness app with a React and Vite frontend and a Node.js and Express API. Users can log meals, analyze meal photos, get workout suggestions, see a daily nutrition dashboard, and chat with an AI assistant about their goals.'],
      steps: [['form', 'Log meals and workouts'], ['gear', 'AI insights'], ['doc', 'Daily dashboard and reports']],
      tags: ['React', 'Vite', 'Node.js', 'Express'],
    },
    {
      slug: 'network-sql-assistant', group: 'github',
      title: 'Network SQL Assistant',
      repo: 'https://github.com/alley-w/Network-SQL-Assistant',
      card: 'A learning project toward a text-to-SQL assistant for network monitoring.',
      body: [
        'A learning project toward a text-to-SQL assistant for network monitoring. In a local browser interface, you ask a question, review the SQL it generates, and then run it through a restricted, read-only executor against synthetic data. Results can be downloaded as CSV.',
        'It also includes a Docker-based SQL lab and an evaluation suite that checks generated SQL against reference queries. A live model connection still requires setup, and interface utilization and outage data are future work.',
      ],
      steps: [['form', 'Ask a question'], ['code', 'Review the generated SQL'], ['shield', 'Run it read-only']],
      tags: ['Python', 'SQL', 'Streamlit', 'Docker'],
    },
    {
      slug: 'cost-splitter', group: 'github',
      title: 'Cost Splitter',
      repo: 'https://github.com/alley-w/Cost-Splitter',
      card: 'A Java desktop app that helps roommates and friends split shared expenses and see who owes whom.',
      body: ['A Java app for groups who share groceries, supplies, or dining costs. Members are added to a group, each purchase is split across the people sharing it, and balances update automatically. The group can be saved to a file and loaded again later.'],
      steps: [['person', 'Add members'], ['tool', 'Split each purchase'], ['db', 'See balances']],
      tags: ['Java', 'Desktop GUI', 'Save and load'],
    },
    {
      slug: 'breast-cancer-classification', group: 'earlier',
      title: 'Breast Cancer Classification · AI4ALL 2022',
      short: 'Breast Cancer Classification',
      card: 'Compared SVM, decision tree, and k-NN models for classifying tumours as malignant or benign, and looked past accuracy to which mistakes each model made.',
      body: [
        'In SFU’s AI4ALL “Invent the Future” program, my team of three built a model to classify breast tumours as malignant or benign. We cleaned the dataset, then trained and compared a support vector machine, a decision tree, and a k-nearest neighbours model. On the test set they scored 97.2%, 96.5%, and 94.4%.',
        'A higher accuracy score didn’t settle which model was best, so we compared the kinds of mistakes each one made. The SVM’s errors were evenly split between false positives and false negatives. Most of k-NN’s errors were false negatives, the riskier mistake for a diagnosis. I presented our methods and the k-NN model.',
      ],
      steps: [['db', 'Clean the dataset'], ['gear', 'Train three models'], ['compare', 'Compare accuracy and errors']],
      tags: ['Python', 'Machine learning', 'Classification'],
    },
    {
      slug: 'distracted-drivers', group: 'earlier',
      title: 'Distracted Driver Detection · Inspirit AI 2023',
      short: 'Distracted Driver Detection',
      card: 'Trained image classifiers to spot distracted drivers. Transfer learning reached over 85% accuracy, and saliency maps showed what the model was paying attention to.',
      body: [
        'In the Inspirit AI Scholars program, my team used computer vision to detect distracted drivers from small 64×64 images. We compared a basic neural network, a convolutional neural network, and transfer learning. Transfer learning worked best, with over 85% accuracy.',
        'We used saliency maps to see which parts of an image the model relied on, and a confusion matrix to check its mistakes. False negatives, the misses that matter most on the road, were rare. We also discussed privacy and the limits we hit: very pixelated images, limited GPU time in Colab, and a two-week timeline.',
      ],
      steps: [['files', 'Prepare driver images'], ['gear', 'Compare MLP, CNN, transfer learning'], ['flag', 'Explain with saliency maps']],
      tags: ['Python', 'Computer vision', 'CNNs', 'Transfer learning'],
    },
  ];
  const GROUPS = [
    ['coop', 'BC Hydro co-op'],
    ['hackathon', 'Hackathons'],
    ['github', 'On GitHub'],
    ['earlier', 'Earlier projects'],
  ];

  // Sports page: medal and club photos shown as bouncing ping-pong balls.
  // label: event on the table edge; title: the result, shown under the table and in the viewer.
  // Captions say only what each photo shows. pos/zoom frame the round thumbnail.
  const SPORT_PHOTOS = [
    {
      src: 'public/sports/nctta-2025-26.jpg',
      label: 'NCTTA 2025–26',
      title: 'Women’s Team Champion',
      alt: 'Two NCTTA Pacific Northwest 2025–2026 plaques, Women’s Team Champion and Coed Team Champion, with one Champion medal and two Runner-Up medals on a table tennis table.',
      caption: 'NCTTA Pacific Northwest 2025–2026: I played on the UBC women’s team, Women’s Team Champion. Also shown: the Coed Team Champion plaque and Champion and Runner-Up medals.',
      pos: '50% 40%', zoom: 1.25,
    },
    {
      src: 'public/sports/ubc-finance-officer.jpg',
      label: 'UBC 2025–26',
      title: 'Finance officer',
      alt: 'UBC Table Tennis team 2025–2026 graphic: Alley Wu, Finance, 2nd year Computer Science, holding a paddle beside a table.',
      caption: 'UBC Table Tennis team: I’ve played on the team since 2024 and became finance officer in 2025.',
      pos: '72% 66%', zoom: 1.7,
    },
    {
      src: 'public/sports/bc-secondary-2024.jpg',
      label: 'Provincials 2024',
      title: 'Girls Team & Doubles, 3rd',
      alt: 'Two bronze medals from the 2024 B.C. high school provincials: B.C. Secondary Schools Girls Team 3rd Place and Girls Doubles 3rd Place.',
      caption: '2024 B.C. high school provincials: Girls Team 3rd Place and Girls Doubles 3rd Place.',
      pos: '50% 48%', zoom: 1.2,
    },
    {
      src: 'public/sports/bc-secondary-2023.jpg',
      label: 'Provincials 2023',
      title: 'Girls Team, 3rd',
      alt: 'A bronze medal from the 2023 B.C. high school provincials: B.C. Secondary Schools Girls Team 3rd Place.',
      caption: '2023 B.C. high school provincials: Girls Team 3rd Place.',
      pos: '42% 45%', zoom: 1.35,
    },
  ];

  return { PROJECTS, GROUPS, SPORT_PHOTOS };
});

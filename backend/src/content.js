export const profile = {
  name: 'Gaurav Paudel',
  role: 'QA Engineer | Cybersecurity Enthusiast | Security Researcher',
  availability: 'Open to opportunities',
  location: 'Kathmandu, Nepal',
  focus: 'Cybersecurity & QA',
  facts: [
    { value: '6', label: 'featured projects & labs' },
    { value: 'QA Engineer', label: 'Navdev Technology' },
    { value: 'BSc (Hons)', label: 'Ethical Hacking & Cybersecurity' },
    { value: 'Kathmandu', label: 'Nepal' },
  ],
  skills: [
    {
      title: 'Cybersecurity',
      items: [
        'Penetration Testing',
        'Web Application Security',
        'Vulnerability Assessment',
        'OWASP Top 10',
        'Network Security',
        'Digital Forensics',
        'Security Monitoring',
        'Incident Investigation',
        'Malware Analysis',
        'Reverse Engineering',
        'Active Directory Security',
        'LLM Application Security',
      ],
    },
    {
      title: 'Tools',
      items: [
        'Burp Suite',
        'Wireshark',
        'Nmap',
        'Metasploit',
        'Ghidra',
        'Volatility',
        'Frida',
        'Objection',
        'John the Ripper',
        'Linux Security Tools',
      ],
    },
    {
      title: 'Programming and Development',
      items: [
        'Python',
        'Bash',
        'JavaScript',
        'SQL',
        'React',
        'Node.js',
        'MySQL',
        'HTML and CSS',
        'Git and GitHub',
      ],
    },
    {
      title: 'Systems',
      items: [
        'Arch Linux',
        'Ubuntu',
        'Windows',
        'Windows Server',
        'Active Directory',
        'VirtualBox',
        'QEMU',
        'Cisco Packet Tracer',
      ],
    },
    {
      title: 'Research Interests',
      items: [
        'Security Operations Centre (SOC)',
        'Threat Detection and Incident Response',
        'Malware Analysis and Reverse Engineering',
        'Vulnerability Research',
        'Web and Infrastructure Penetration Testing',
        'AI and LLM Security',
        'Cloud Security',
        'Digital Forensics',
      ],
    },
  ],
};

export const projectTypes = ['Web App', 'Security Research', 'Forensics', 'Systems'];
export const filters = ['All', ...projectTypes];

export const projectGroups = [
  {
    id: 'projects',
    name: 'Projects & research',
    meta: 'Builds, assessments and technical research',
    projects: [
      {
        slug: 'agri-app',
        title: 'Agri-App',
        type: 'Web App',
        headline: 'A web platform designed for Nepali farmers.',
        summary:
          'A web-based agricultural platform that brings marketplace features, weather updates, government schemes and farm management tools into one place.',
        problem:
          'Farmers often need to check several sources for weather, government schemes, soil testing and market information. A single platform can make these services easier to reach.',
        approach:
          'I built the platform with React, Vite and Tailwind CSS on the front end, and Node.js, MySQL and Sequelize on the back end. The features include an agricultural marketplace, weather information, government schemes, soil testing, educational resources, equipment rental, expert consultation and farm management.',
        result:
          'A full web application for Nepali farmers that combines agricultural information and services in one interface. The source code is available on GitHub.',
        stack: ['React', 'Vite', 'Tailwind CSS', 'Node.js', 'MySQL', 'Sequelize'],
        role: 'Developer',
        timeline: 'Web application',
        year: 'Personal project',
        link: 'https://github.com/0x6c75666679/Agriapp',
      },
      {
        slug: 'cipherlab-llm-pentest',
        title: 'Cipherlab.local — LLM Penetration Testing',
        type: 'Security Research',
        headline: 'A black-box security assessment of an LLM-based application.',
        summary:
          'A black-box security assessment of an LLM-based application, with vulnerability validation, proof-of-concept notes and remediation recommendations.',
        problem:
          'LLM applications can add new attack paths on top of familiar web weaknesses. The assessment looked at how the application handled rate limits, identifiers, password resets, input and server-side requests.',
        approach:
          'The assessment covered an X-Forwarded-For rate-limit bypass, a UUID v1 IDOR, a password reset redirect vulnerability, stored XSS and JSONP, blind SSRF and NoSQL injection. Each issue was validated and documented with a proof of concept.',
        result:
          'The work includes vulnerability validation, proof-of-concept documentation, CVSS v3.1 risk assessment and remediation recommendations.',
        stack: ['LLM Security', 'Web Application Security', 'OWASP Top 10', 'CVSS v3.1'],
        role: 'Security researcher',
        timeline: 'Black-box assessment',
        year: 'Security research',
      },
      {
        slug: 'digital-forensics-investigation',
        title: 'Digital Forensics Investigation',
        type: 'Forensics',
        headline: 'A practical forensic investigation from evidence to timeline.',
        summary:
          'A practical forensic investigation covering memory, network traffic, disk, file system and email evidence.',
        problem:
          'A forensic investigation needs evidence from several sources to be examined and connected into a clear timeline.',
        approach:
          'I used Volatility for memory analysis and Wireshark for network traffic analysis. The investigation also covered disk and file-system examination, email forensics and evidence timeline reconstruction.',
        result:
          'The work produced incident documentation that records the investigation and the reconstructed evidence timeline.',
        stack: ['Volatility', 'Wireshark', 'Digital Forensics', 'Email Forensics'],
        role: 'Investigator',
        timeline: 'Practical investigation',
        year: 'Practical lab',
      },
      {
        slug: 'linux-kernel-cve-2022-49205',
        title: 'Linux Kernel Vulnerability Research',
        type: 'Security Research',
        headline: 'Research into CVE-2022-49205 and Linux BPF sockmap.',
        summary:
          'Technical research on CVE-2022-49205, a Linux BPF sockmap double-uncharge issue.',
        problem:
          'Understanding the vulnerability requires context on Linux kernel internals, BPF sockmap behaviour and how the double-uncharge condition can occur.',
        approach:
          'I studied the vulnerability details and the surrounding Linux kernel internals, with a focus on vulnerability analysis and technical research.',
        result:
          'Research notes cover CVE-2022-49205, the relevant kernel concepts and the analysis of the issue.',
        stack: ['Linux Kernel', 'BPF Sockmap', 'Vulnerability Analysis'],
        role: 'Researcher',
        timeline: 'Technical research',
        year: 'Security research',
      },
    ],
  },
  {
    id: 'labs',
    name: 'Labs & concepts',
    meta: 'Hands-on practice and demonstration concepts',
    projects: [
      {
        slug: 'active-directory-lab',
        title: 'Active Directory Administration Lab',
        type: 'Systems',
        headline: 'A Windows Server and Active Directory practice lab.',
        summary:
          'A practical Windows Server and Active Directory environment for administration, DNS setup, domain changes and troubleshooting.',
        problem:
          'Managing an Active Directory domain needs practice with identity services, DNS and domain-level changes.',
        approach:
          'The lab includes domain controller administration, DNS configuration, Active Directory domain renaming, PowerShell administration and domain infrastructure troubleshooting.',
        result:
          'A working lab environment used to practise common domain administration and troubleshooting tasks.',
        stack: ['Windows Server', 'Active Directory', 'PowerShell', 'DNS'],
        role: 'Lab practice',
        timeline: 'Hands-on lab',
        year: 'Practical lab',
      },
      {
        slug: 'soc-monitoring-detection',
        title: 'SOC Monitoring and Attack Detection',
        type: 'Security Research',
        headline: 'A practical concept for monitoring logins and detecting attacks.',
        summary:
          'A security demonstration concept involving simulated password attacks, authentication monitoring, suspicious login detection, alerts and incident investigation.',
        problem:
          'A SOC analyst needs a clear path from a suspicious login attempt to an alert and a documented investigation. This concept shows that path in a lab setting.',
        approach:
          'The concept covers simulated password attacks, authentication monitoring, suspicious login detection, security alerts and incident investigation.',
        result:
          'A demonstration plan for practising detection and incident investigation. It is a lab concept, not a deployed production SOC.',
        stack: ['Security Monitoring', 'Authentication Monitoring', 'Incident Investigation'],
        role: 'Lab concept',
        timeline: 'Monitoring & detection',
        year: 'Demonstration concept',
      },
    ],
  },
];

export const projects = projectGroups.flatMap((group) => group.projects);

export function getProjects(type) {
  const wantsAll = type === undefined || type === null || String(type).trim() === '' || String(type).trim().toLowerCase() === 'all';

  if (wantsAll) {
    return {
      filters: [...filters],
      groups: structuredClone(projectGroups),
      total: projects.length,
    };
  }

  const requested = String(type).trim().toLowerCase();
  const match = projectTypes.find((projectType) => projectType.toLowerCase() === requested);

  if (!match) {
    return null;
  }

  const groups = projectGroups
    .map((group) => ({
      ...group,
      projects: group.projects.filter((project) => project.type === match),
    }))
    .filter((group) => group.projects.length > 0);

  return {
    filters: [...filters],
    groups,
    total: groups.reduce((sum, group) => sum + group.projects.length, 0),
  };
}

export function getProject(slug) {
  const wanted = String(slug).trim().toLowerCase();
  return projects.find((project) => project.slug === wanted) ?? null;
}

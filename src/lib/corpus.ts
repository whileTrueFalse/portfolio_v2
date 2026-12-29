/** The passages the retrieval section searches over. Real text, nothing padded. */

export type Passage = {
  id: string;
  title: string;
  source: string;
  text: string;
};

export const corpus: Passage[] = [
  {
    id: 'winbold',
    title: 'Multi-agent market assistants',
    source: 'Winbold Data Systems, Jan 2026 — now',
    text: 'AI/ML engineer building multi-agent AI workflows and LLM-integrated assistants for real-time market monitoring and automated reporting. Agents split the work: one pulls market data, one summarises movement, one drafts the daily report for a human to approve. Built on LLM tool calling with guardrails on what each agent may touch.',
  },
  {
    id: 'kaajori',
    title: 'Finance chatbot on RAG',
    source: 'Kaajori AI India, Feb — Jul 2025',
    text: 'Machine learning intern. Built a finance chatbot on retrieval-augmented generation, large language models and reinforcement learning, reaching 80% accuracy on real-time market analysis and prediction. Built the retrieval pipeline, the prompt layer, vector search and the feedback loop that tuned responses against live market data.',
  },
  {
    id: 'sofueled',
    title: 'Grain grading vision models',
    source: 'Sofueled Media, Sep — Oct 2025',
    text: 'Machine learning intern. Engineered YOLOv5 and CNN computer vision models for rice and wheat grading, delivering a 30% efficiency gain and automating real-time inspection on a moving line. Object detection and image classification from camera frames, replacing a manual quality inspection step.',
  },
  {
    id: 'tutelr',
    title: 'Network hardening and audits',
    source: 'Tutelr Inc., Jul — Oct 2024',
    text: 'Cybersecurity intern. Ran vulnerability assessments and security audits on critical systems, then hardened firewalls, VPNs and IDS/IPS across the organisation network. Penetration testing with Burp Suite, Wireshark and Kali Linux.',
  },
  {
    id: 'sih',
    title: 'Encryption and multi-factor authentication',
    source: 'Smart India Hackathon, May — Sep 2024',
    text: 'Application developer. Added end-to-end encryption and SSL to a discussion forum, then built its multi-factor authentication system for secure verified logins. Applied cryptography and secure session handling.',
  },
  {
    id: 'forge',
    title: 'Forge, a sandbox for AI coding agents',
    source: 'Prototype, 2026',
    text: 'A terminal engine that runs AI coding agents against synthetic company data instead of production. The init, attach, run, diff and approve lifecycle works end to end. A policy engine intercepts wildcard selects, unscoped updates and stray HTTP calls, and writes inspectable artifacts. Node.js and TypeScript.',
  },
  {
    id: 'ml-stack',
    title: 'Machine learning stack',
    source: 'Skills',
    text: 'PyTorch, TensorFlow, Keras, scikit-learn, Hugging Face transformers, spaCy, NLTK. Deep learning, convolutional neural networks, transfer learning, model evaluation and deployment.',
  },
  {
    id: 'llm-stack',
    title: 'LLM and agent stack',
    source: 'Skills',
    text: 'Retrieval-augmented generation, vector search and embeddings, prompt engineering, LLM tool calling, multi-agent orchestration, reinforcement learning from feedback, guardrails and evaluation.',
  },
  {
    id: 'vision-stack',
    title: 'Computer vision stack',
    source: 'Skills',
    text: 'YOLOv5, convolutional neural networks, OpenCV, image classification, object detection, real-time inference on video streams, dataset labelling and augmentation.',
  },
  {
    id: 'security-stack',
    title: 'Security and infrastructure stack',
    source: 'Skills',
    text: 'Penetration testing, Burp Suite, Wireshark, Kali Linux, multi-factor authentication design, firewalls, VPN, IDS and IPS, Docker, Git, GitLab, secure deployment.',
  },
  {
    id: 'foundations',
    title: 'Languages and data tools',
    source: 'Skills',
    text: 'Python, SQL, Flask, Postman, Power BI, Tableau, plus C, C++, C# and Java from earlier coursework. Data analysis, dashboards and reporting.',
  },
  {
    id: 'end-to-end',
    title: 'How I work',
    source: 'Approach',
    text: 'Data in, model trained, service deployed, access controlled, result measured. On the grain project that meant the camera, the model and the production line it runs on, not a notebook handed over at the end. Machine learning reaches production through infrastructure, and most ML work treats that infrastructure as somebody else problem.',
  },
  {
    id: 'availability',
    title: 'Availability, location and contact',
    source: 'Contact',
    text: 'Based in India, on IST, currently working with a United States team at Winbold Data Systems. Open to AI and machine learning engineering work. Reach Samarth Ganorkar at samarthganorkar@gmail.com or on GitHub at whileTrueFalse.',
  },
  {
    id: 'education',
    title: 'Education',
    source: 'Education',
    text: 'Bachelor of Technology from Deogiri Institute of Engineering and Management Studies in Aurangabad, India, studied from 2021 to 2025. English at C1 and C2 level, Marathi and Hindi as mother tongues.',
  },
  {
    id: 'repos',
    title: 'Open code',
    source: 'GitHub',
    text: 'Public repositories include FORGE, an execution sandbox for AI agents written in TypeScript; voice-bot, a speaking clone built on a voice pipeline; TTV-v1.1, text to video generation on the Replicate API using seedance-1-pro; WinClock, a native Windows world clock in C++; and PaperPlane in TypeScript.',
  },
];

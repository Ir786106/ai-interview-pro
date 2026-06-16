export const roleTracks = [
  "Software Engineer",
  "Data Analyst",
  "Product Manager",
  "Business Analyst",
  "Marketing Specialist",
  "Customer Support",
  "HR Officer",
  "Sales Representative",
  "Finance Associate",
  "Healthcare Administrator"
];

export const mcqBank = [
  {
    role: "Software Engineer",
    difficulty: "basic",
    question: "Which HTTP status code usually means a request succeeded?",
    options: ["200", "301", "404", "500"],
    answer: "200",
    competency: "Web fundamentals"
  },
  {
    role: "Software Engineer",
    difficulty: "intermediate",
    question: "In a MERN app, what is Express.js mainly responsible for?",
    options: ["Rendering React components", "Creating the API/server layer", "Storing database documents", "Styling the UI"],
    answer: "Creating the API/server layer",
    competency: "Backend architecture"
  },
  {
    role: "Software Engineer",
    difficulty: "advanced",
    question: "Which technique best reduces repeated database reads for frequently requested data?",
    options: ["Caching", "More CSS", "Longer JWT expiry", "Bigger images"],
    answer: "Caching",
    competency: "Scalability"
  },
  {
    role: "Data Analyst",
    difficulty: "basic",
    question: "What does a median represent?",
    options: ["The middle value", "The largest value", "The sum of values", "The duplicate value"],
    answer: "The middle value",
    competency: "Statistics"
  },
  {
    role: "Data Analyst",
    difficulty: "intermediate",
    question: "Which chart is usually best for showing change over time?",
    options: ["Line chart", "Pie chart", "Word cloud", "Scatter map"],
    answer: "Line chart",
    competency: "Visualization"
  },
  {
    role: "Product Manager",
    difficulty: "intermediate",
    question: "What is the strongest reason to prioritize a feature?",
    options: ["It is easy to build", "It aligns with user impact and business goals", "A competitor has it", "The UI looks modern"],
    answer: "It aligns with user impact and business goals",
    competency: "Prioritization"
  },
  {
    role: "Business Analyst",
    difficulty: "basic",
    question: "What is a user story mainly used for?",
    options: ["Capturing a user need in simple language", "Writing payroll", "Deploying a database", "Designing a logo"],
    answer: "Capturing a user need in simple language",
    competency: "Requirements"
  },
  {
    role: "Marketing Specialist",
    difficulty: "basic",
    question: "What does CTR stand for?",
    options: ["Click-through rate", "Customer tax return", "Creative tracking rule", "Campaign timing ratio"],
    answer: "Click-through rate",
    competency: "Marketing analytics"
  },
  {
    role: "Customer Support",
    difficulty: "basic",
    question: "What should you do first when a customer is angry?",
    options: ["Interrupt them", "Listen and acknowledge the issue", "Close the ticket", "Blame policy"],
    answer: "Listen and acknowledge the issue",
    competency: "Empathy"
  },
  {
    role: "HR Officer",
    difficulty: "intermediate",
    question: "What is structured interviewing designed to improve?",
    options: ["Consistency and fairness", "Office decoration", "Salary secrecy", "Resume length"],
    answer: "Consistency and fairness",
    competency: "Hiring process"
  }
];

export const fallbackQuestions = [
  {
    text: "Tell me about a challenging project you handled. Use the STAR method and include measurable impact.",
    type: "behavioral",
    competency: "Structured communication",
    rubric: "Situation, Task, Action, Result, metrics, ownership and reflection."
  },
  {
    text: "Explain one technical or role-specific concept you use often, as if you were explaining it to a non-technical stakeholder.",
    type: "technical",
    competency: "Technical clarity",
    rubric: "Accuracy, simplicity, examples, and ability to adapt to audience."
  },
  {
    text: "Describe a time you received critical feedback. What changed in your work afterward?",
    type: "behavioral",
    competency: "Growth mindset",
    rubric: "Accountability, humility, concrete learning, changed behavior."
  },
  {
    text: "How would you prioritize tasks when everything feels urgent? Give a specific framework.",
    type: "behavioral",
    competency: "Prioritization",
    rubric: "Tradeoffs, stakeholder impact, deadlines, communication and execution."
  },
  {
    text: "What would you do in the first 30 days after joining this role?",
    type: "behavioral",
    competency: "Role readiness",
    rubric: "Learning plan, relationship building, quick wins and measurable goals."
  }
];

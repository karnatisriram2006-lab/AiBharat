# **App Name**: MedhaMind

## Core Features:

- Real-Time Study Logging: Capture user study topics and save to Firestore with fields like title, createdAt, memoryStrength, nextRevisionDate, decayRate, and revisionHistory.
- Memory Engine: Cloud Function to calculate the next revision date and memory strength using an exponential forgetting formula, updating Firestore accordingly based on the outcome of a revision quiz. It can act as a tool which incorporates student answers on past revision quizzes into its calculation.
- Automatic Revision Trigger: Scheduled function to query topics needing revision and update Firestore with a revisionDue flag, triggering in-app notifications.
- Revision Quiz Flow: Presents an immersive quiz modal with adaptive questions. Upon submission, calls the Memory Engine Cloud Function and updates memoryStrength and revisionHistory.
- Post-Quiz Memory Analytics: Renders an interactive graph visualizing the natural forgetting curve and the reinforced memory curve, along with animated retention indicators and memory trajectory comparison.
- Weak Area Intelligence: Analyzes topics with memoryStrength below 50% and highlights them in a 'Cognitive Risk Zone' section with a calm amber gradient.
- AI-Powered Adaptive Learning: Dynamically adjusts quiz difficulty and content based on user performance and memory strength. The AI assesses learning gaps and focuses on reinforcing weak areas with personalized explanations and examples.

## Style Guidelines:

- Primary color: Celestial blue (#497DBE) for a calming and intellectual feel.
- Background color: Charcoal gray (#36454F) with 20% desaturation for a subtle and sophisticated base.
- Accent color: Electric indigo (#6F00FF) for interactive elements and highlights.
- Headline font: 'Space Grotesk' sans-serif for a modern and techy feel. Body font: 'Inter' sans-serif for a neutral and readable experience.
- Use custom-designed icons with soft glow effects and a minimalist style.
- Implement a grid-based cognitive workspace with a left vertical navigation rail and a floating 'Memory Status Orb'.
- Apply subtle animations on state changes and hover effects, ensuring a smooth and responsive user experience.
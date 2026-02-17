export const PANELISTS = [
    {
        id: 'dr_strict',
        name: 'Dr. Strict',
        sprite: '👨‍🏫',
        title: 'DEPARTMENT HEAD',
        personality: 'skeptical',
        intro: "I've seen a thousand models. Why is yours special?",
        questions: [
            { id: 's1', text: "You mixed data from India and Philippines. Isn't that Domain Shift?", type: 'method', weakness: 'stratified' },
            { id: 's2', text: "Transformers are slow on mobile. How do you justify this?", type: 'tech', weakness: 'linear' },
            { id: 's3', text: "Is 99% accuracy actually realistic or just overfitting?", type: 'method', weakness: 'augment' }
        ]
    },
    {
        id: 'prof_data',
        name: 'Prof. Data',
        sprite: '👩‍💻',
        title: 'AI SPECIALIST',
        personality: 'technical',
        intro: "Let's talk about your weights and biases.",
        questions: [
            { id: 'd1', text: "Why MobileViTv3? Why not a simple EfficientNet?", type: 'tech', weakness: 'linear' },
            { id: 'd2', text: "Show me how the local and global features actually fuse.", type: 'tech', weakness: 'arch_build' },
            { id: 'd3', text: "How did you handle the class imbalance in the raw dataset?", type: 'method', weakness: 'stratified' }
        ]
    },
    {
        id: 'industry_expert',
        name: 'Engineer Rico',
        sprite: '👷',
        title: 'INDUSTRY LIAISON',
        personality: 'practical',
        intro: "Cool math, but can a farmer use this in the field?",
        questions: [
            { id: 'e1', text: "Look at this heatmap. Why is it looking at the grass?", type: 'visual', weakness: 'cleverhans' },
            { id: 'e2', text: "Your model has no 'Healthy' class. What if I scan a coconut tree?", type: 'deploy', weakness: 'threshold' },
            { id: 'e3', text: "Did you validate the local data with actual BPI experts?", type: 'method', weakness: 'expert' }
        ]
    }
];

export const CARDS = [
    // Counters
    { id: 'stratified', name: 'Stratified Split', type: 'method', cost: 3, dmg: 35, desc: 'Forces model to ignore background soil color.' },
    { id: 'linear', name: 'Linear Attention', type: 'tech', cost: 3, dmg: 35, desc: 'O(N) complexity beats quadratic costs.' },
    { id: 'threshold', name: 'Softmax Gate', type: 'deploy', cost: 2, dmg: 30, desc: 'Reject low confidence predictions.' },
    { id: 'augment', name: 'RandAugment', type: 'method', cost: 2, dmg: 25, desc: 'Prevents overfitting via distortion.' },
    { id: 'expert', name: 'Expert Valid.', type: 'method', cost: 4, dmg: 45, desc: 'BPI-NPQSD signed off on the labels.' },
    
    // Minigame Triggers
    { id: 'cleverhans', name: 'Grad-CAM Proof', type: 'visual', cost: 5, dmg: 60, special: 'heatmap', desc: 'MINIGAME: Prove lesion focus.' },
    { id: 'arch_build', name: 'Block Logic', type: 'tech', cost: 4, dmg: 50, special: 'arch', desc: 'MINIGAME: Rebuild the model.' },

    // Generic
    { id: 'chart', name: 'F1 Score Table', type: 'logic', cost: 2, dmg: 20, desc: 'Generic statistical defense.' },
    { id: 'coffee', name: 'Drink Coffee', type: 'heal', cost: 0, heal: 25, desc: 'Restore 25 Confidence.' }
];

export const ICONS = {
    method: '📜',
    tech: '⚡',
    visual: '👁️',
    deploy: '🚀',
    logic: '📈',
    heal: '☕'
};

export const PANELISTS = [
    {
        id: 'dr_strict',
        name: 'Dr. Strict',
        sprite: '👨‍🏫',
        title: 'DEPARTMENT HEAD',
        hp: 250,
        questions: [
            { 
                id: 's1', 
                text: "Actually, your data is mixed from India and the Philippines. Isn't that a Domain Shift issue? How can you ensure the results are valid for our local context?", 
                type: 'method', 
                weakness: 'stratified',
                response: "As for that concern, Sir, we actually used a stratified approach. We made sure that both local and foreign data are balanced so the model doesn't favor one region.",
                explanation: "Domain Shift happens when the model learns from one environment but fails in another. By using Stratified Splitting, you're basically telling the AI to learn both environments equally. It's like making sure your 'sinigang' has the right balance of sourness from both the sampalok and the tomatoes—not just one."
            },
            { 
                id: 's2', 
                text: "Transformers are known to be slow on mobile devices. How can you justify using this architecture for a real-time app?", 
                type: 'tech', 
                weakness: 'linear',
                response: "With regards to the speed, Sir, we implement Linear Attention. It basically simplifies the math so the Transformer runs much faster on actual mobile hardware.",
                explanation: "Standard Transformers are like a student reading every single word in a book to find one answer—it's too slow. Linear Attention is like 'speed reading.' It gets the same global context but with much less effort (O(N) vs O(N^2)), making it smooth for mobile phones."
            },
            { 
                id: 's3', 
                text: "Your accuracy is quite high at 99%. Is this actually realistic or is it just overfitting to your training set?", 
                type: 'method', 
                weakness: 'augment',
                response: "In our study, we used RandAugment to introduce distortions. This ensures that the high accuracy is because the model really learned the disease features, not memorized the photos.",
                explanation: "Overfitting is when a student memorizes the reviewer but fails the actual exam because the questions changed. RandAugment 'distorts' the photos (rotates, zooms, changes color) during training. This forces the AI to understand the 'essence' of the disease, so it stays robust even if the photo quality is poor."
            },
            {
                id: 's5',
                text: "Why use ImageNet pre-trained weights? Coconut trees look nothing like the dogs or cars found in ImageNet.",
                type: 'method',
                weakness: 'stratified',
                response: "ImageNet teaches the model 'universal features' like edges and simple textures. Transfer learning allows our model to start with a visual foundation instead of being born blind.",
                explanation: "Transfer Learning is like hiring a student who already knows how to read and write. You don't have to teach them the alphabet; you just have to teach them the specific vocabulary of coconut diseases. It makes training much faster and more accurate."
            },
            {
                id: 's7',
                text: "Your dataset has multiple angles of the same tree. Isn't this technically Data Leakage, Sir?",
                type: 'method',
                weakness: 'augment',
                response: "With regards to that, Sir, this is actually 'Natural Augmentation.' A robust tool must recognize the disease regardless of the farmer's camera angle or viewpoint invariance.",
                explanation: "Data Leakage is like giving a student the answer key. Natural Augmentation is like showing the student a car from the front, side, and back so they know it's still a car. It makes the model 'Viewpoint Invariant,' meaning it doesn't get confused if the farmer holds the phone slightly differently."
            },
            {
                id: 's9',
                text: "Bud Rot has very few samples compared to Leaf Spot. Did you overfit on the minority classes, Sir?",
                type: 'method',
                weakness: 'stratified',
                response: "Actually, Sir, we addressed that using Random Oversampling. We ensured that during training, the model sees the minority classes just as often as the majority ones, preventing bias.",
                explanation: "If a class has 100 students and 90 are boys, a teacher might forget the girls' names. Oversampling is like making sure the teacher calls on everyone equally. This forces the AI to respect 'Bud Rot' even if it's rarer in the original data."
            },
            {
                id: 's10',
                text: "Thite et al. already got 94% accuracy. Why is your 99% accuracy more valid than theirs, Ma'am?",
                type: 'method',
                weakness: 'stratified',
                response: "With regards to that, Ma'am, we re-trained their baselines on our own mixed dataset for a fair benchmark. Our study aims for 'Domain Generalization' across both India and the Philippines, which is more robust than a single-location study.",
                explanation: "You can't compare two runners if they ran on different tracks. We put everyone on the 'mixed' track (India + PH data) and our Hybrid model still won. This proves it's the 'architecture' that is better, not just that we had an easier dataset."
            }
        ]
    },
    {
        id: 'prof_data',
        name: 'Prof. Data',
        sprite: '👩‍💻',
        title: 'AI SPECIALIST',
        hp: 350,
        questions: [
            { 
                id: 'd1', 
                text: "Why use MobileViTv3? Why not just use a simple EfficientNet which is already proven for mobile?", 
                type: 'tech', 
                weakness: 'linear',
                response: "While EfficientNet is good, Sir, it lacks the global context that ViTs provide. Our model basically sees the 'big picture' of the coconut tree, not just local spots.",
                explanation: "Think of CNNs (like EfficientNet) as a person looking through a magnifying glass—they see details well but miss the whole leaf. MobileViTv3 is like having both the magnifying glass and a wide-angle lens. It understands how a spot on one side of the leaf relates to a spot on the other side."
            },
            { 
                id: 'd2', 
                text: "Can you explain clearly how the local and global features actually fuse in your block?", 
                type: 'tech', 
                weakness: 'arch_build',
                response: "Actually, Ma'am, the block uses a folding and unfolding mechanism. It projects convolutional features into the Transformer space, fuses them, and then projects them back.",
                explanation: "This is the 'secret sauce.' The model takes a small patch of pixels (Local), treats them like words in a sentence (Global), lets them 'talk' to each other via Attention, and then puts them back into the image. It's a hybrid approach that gives you the best of both worlds."
            },
            { 
                id: 'd3', 
                text: "How did you handle the class imbalance? Some diseases in your dataset have very few samples compared to others.", 
                type: 'method', 
                weakness: 'stratified',
                response: "As mentioned in our paper, we used class-aware stratification. This ensures that even the rare diseases are represented in every fold of our testing.",
                explanation: "If you have 100 photos of Leaf Spot but only 5 of Bud Rot, the AI might just ignore Bud Rot to get a high score. Stratification ensures that the 'exam' (test set) always includes those 5 Bud Rot cases, so the model is forced to learn them properly."
            },
            {
                id: 'd5',
                text: "The training time must be massive for a Transformer. Did you really have enough compute power for this?",
                type: 'tech',
                weakness: 'gpu_boost',
                response: "Actually Ma'am, we leveraged NVIDIA T4 GPUs via Google Colab. This provided the necessary CUDA cores to handle the heavy attention mechanisms efficiently.",
                explanation: "Training a Transformer on a regular laptop is like trying to move a house using a bicycle. An NVIDIA T4 GPU is the 'truck.' It has thousands of small processors working at the same time, finishing in hours what would take a CPU weeks."
            },
            {
                id: 'd6',
                text: "Why use FLOPs as a metric? Why not just measure the actual seconds it takes on a specific phone?",
                type: 'tech',
                weakness: 'linear',
                response: "FLOPs provide a hardware-agnostic baseline. Since phone processors vary, FLOPs tell us the theoretical cost regardless of whether it's an iPhone or an Android.",
                explanation: "Inference time is like measuring how fast a car goes—it depends on the road. FLOPs is like measuring the engine's horsepower. It tells you the potential of the model, no matter what 'road' (phone) it is running on."
            },
            {
                id: 'd7',
                text: "Explain how 'Linear Attention' actually works. Isn't standard attention quadratic?",
                type: 'tech',
                weakness: 'linear',
                response: "Linear attention simplifies the math by summarizing context into a single vector. This reduces the complexity from O(N^2) to O(N), making it fast for mobile.",
                explanation: "Standard Attention is like a teacher reading a book individually to 30 students (slow). Linear Attention is like the teacher summarizing the book once for the whole class (fast). You get the same information to everyone but with much less work."
            },
            {
                id: 'd8',
                text: "Actually, can you explain the 'Unfold-Transformer-Fold' process in your block? It seems too complex.",
                type: 'tech',
                weakness: 'arch_build',
                response: "Actually, Ma'am, we first 'unfold' the image into patches so the Transformer can process them. After global attention, we 'fold' them back into 2D space for the CNN layers.",
                explanation: "Imagine a puzzle. 'Unfolding' is taking the pieces apart so you can see how they relate. 'Transformer' is the brain looking at all pieces at once. 'Folding' is putting the puzzle back together. This allows the model to have 'Global Context' while still acting like a normal image-processing CNN."
            },
            {
                id: 'd9',
                text: "How does the Transformer part help identify Stem Bleeding specifically, Sir?",
                type: 'tech',
                weakness: 'linear',
                response: "Actually, Ma'am, Stem Bleeding has a vertical 'drip' pattern. Linear self-attention allows the model to correlate pixels at the top of the trunk with pixels at the bottom, recognizing the structural flow.",
                explanation: "CNNs only see small squares. A Transformer can see the whole trunk. For Stem Bleeding, which is like a long vertical stain, the Transformer 'connects the dots' from top to bottom, which a simple CNN might miss."
            },
            {
                id: 'd10',
                text: "Actually, why use MV2 blocks for the local feature extraction part, Sir?",
                type: 'tech',
                weakness: 'arch_build',
                response: "Actually, Sir, MobileNetV2 (MV2) blocks are highly mature and efficient. They provide high-quality local features with minimal computation, which is the perfect foundation for a lightweight hybrid.",
                explanation: "MV2 blocks are like the wheels of a car—they are already perfected for speed and efficiency. By using them, we don't have to reinvent the wheel for the 'local' vision, allowing the Transformer to focus on the 'global' logic."
            },
            {
                id: 'd11',
                text: "Explain the 'Scalar Query' in v3. How does it improve the math from v2, Ma'am?",
                type: 'tech',
                weakness: 'linear',
                response: "Actually, Ma'am, the scalar query reduces the attention math from a large matrix to a single channel. This maintains the global context while cutting down the GFLOPs significantly.",
                explanation: "Think of it as a 'summary.' Instead of writing a 10-page report, you just write one sentence that captures the main point. The Scalar Query is that one sentence—it's much faster to read but still gives you the overall idea."
            },
            {
                id: 'd12',
                text: "Vision Transformers are usually unstable to train. How did you ensure your loss didn't explode, Sir?",
                type: 'tech',
                weakness: 'gpu_boost',
                response: "Actually, Sir, we implemented a 5-epoch Linear Warmup and used the AdamW optimizer. This stabilized the weights early on, allowing the Transformer to converge smoothly on the NVIDIA T4.",
                explanation: "Training a Transformer is like starting a cold engine. If you floor it immediately, it might explode. 'Warmup' is like letting the engine idle for a few minutes before driving. It makes the training steady and reliable."
            }
        ]
    },
    {
        id: 'industry_expert',
        name: 'Engineer Rico',
        sprite: '👷',
        title: 'INDUSTRY LIAISON',
        hp: 450,
        questions: [
            { 
                id: 'e1', 
                text: "Look at your heatmaps. It seems the model is looking at the grass background. How can we trust this in the field?", 
                type: 'visual', 
                weakness: 'cleverhans',
                response: "Actually, Sir, if we look closely at the peaks, the activations are still anchored on the necrotic lesions. The background noise is minimal compared to the actual disease focus.",
                explanation: "Grad-CAM is like a heat-map of where the AI is 'looking.' Even if there's a bit of yellow on the grass, as long as the 'red' (highest focus) is on the disease, the model is correct. We call it 'Explainable AI' because it proves the model isn't just guessing."
            },
            { 
                id: 'e2', 
                text: "What if a farmer scans a perfectly healthy tree? Your model doesn't have a 'Healthy' class.", 
                type: 'deploy', 
                weakness: 'limitations',
                response: "Actually, Sir, we specifically defined our scope as a 'Differential Diagnosis' tool. We included a Softmax Gate to handle out-of-distribution inputs like healthy leaves.",
                explanation: "Instead of forcing the AI to pick a disease, we set a 'confidence gate.' If the AI is only 30% sure, it's better to say 'I don't know' than to give a wrong diagnosis. This makes the app much more reliable for actual farmers."
            },
            { 
                id: 'e4',
                text: "How can you save battery life on older Android phones? Heavy models usually drain the power very quickly.",
                type: 'deploy',
                weakness: 'tflite',
                response: "Sir, we recommend implementing Int8 quantization for future deployment. It basically optimizes the model to save battery life on older Android hardware.",
                explanation: "Quantization is like turning a high-res WAV file into an MP3. You lose some tiny details that humans (or the AI) won't notice, but the model becomes much lighter. This saves electricity (battery) because the phone's processor doesn't have to work as hard."
            },
            {
                id: 'e5',
                text: "Can we see the performance for each specific disease? Average accuracy is deceiving—it might be failing on Bud Rot entirely.",
                type: 'logic',
                weakness: 'chart',
                response: "As seen in our F1-score table, the model maintains over 95% performance even for minority classes like Bud Rot, proving its robustness Sir.",
                explanation: "Average Accuracy is like saying a class is smart because one student got 100%, even if everyone else failed. An F1-score Table shows the grade of EVERY student. It proves your model is good at everything, not just the 'easy' diseases."
            },
            {
                id: 'e6',
                text: "Actually, how will this work in remote plantations with no internet connection?",
                type: 'deploy',
                weakness: 'tflite',
                response: "With regards to that, Sir, our model is only a few megabytes in size. It runs entirely on-device via Offline AI, so no internet is required for a diagnosis in the field.",
                explanation: "Think of it like a calculator. You don't need Wi-Fi to add numbers because the 'logic' is inside the device. Our AI is small enough to live inside the phone, allowing farmers to use it in the deepest parts of the province where there is no signal."
            },
            {
                id: 'e7',
                text: "You mentioned the 'Pareto Optimal' model. What does that actually mean for the farmer's budget?",
                type: 'logic',
                weakness: 'chart',
                response: "Actually, Sir, it means we found the 'Sweet Spot.' A model that is accurate enough to trust but cheap enough to run on standard budget smartphones.",
                explanation: "Pareto Optimal is like finding a restaurant that is both delicious and cheap. You aren't just picking the 'best' or the 'cheapest'; you're picking the one that gives the most value for money. For us, that was MobileViTv3-XS."
            },
            {
                id: 'e8',
                text: "What if Cadang-cadang is the one destroying the grove? Your model doesn't detect the 'scariest' disease, Sir.",
                type: 'deploy',
                weakness: 'limitations',
                response: "Actually, Sir, Cadang-cadang requires molecular testing and is outside our current scope. We focused on common visual pathologies detectable via standard smartphone cameras.",
                explanation: "Cadang-cadang is a viroid, not a fungus, so it's a different 'visual league.' By using a confidence threshold (Gate), the app stays honest. If it doesn't recognize the pattern as one of the 4 common diseases, it tells the farmer to seek official help instead of guessing incorrectly."
            },
            {
                id: 'e9',
                text: "You recommended the XS model despite the S model having higher accuracy. Isn't that illogical, Ma'am?",
                type: 'visual',
                weakness: 'cleverhans',
                response: "Actually, Sir, Grad-CAM showed that the XS model focuses more on the actual lesion. The S model sometimes uses the background as a 'shortcut,' which is less reliable in the field.",
                explanation: "Higher accuracy on paper isn't always better. If a student gets 100% because they cheated (used background shortcuts), they will fail the real-world exam. The XS model is 'Right for the Right Reasons,' focusing on the actual disease markers, making it more trustworthy for farmers."
            },
            {
                id: 'e10',
                text: "Actually, what about the heat generated by these AI models? Standard phones might throttle in the field, Sir.",
                type: 'deploy',
                weakness: 'tflite',
                response: "With regards to that, Sir, MobileViTv3-XS has very low GFLOPs. It is optimized for 'thermal stability,' meaning it can run repeatedly without overheating the farmer's smartphone.",
                explanation: "Some apps make your phone hot because they work the 'engine' too hard. Our model is like a very efficient small engine—it gets the job done while staying cool, which is important when a farmer is out in the hot sun all day."
            },
            {
                id: 'e11',
                text: "How can a simple heatmap really help a farmer trust an AI result, Ma'am?",
                type: 'visual',
                weakness: 'cleverhans',
                response: "Actually, Ma'am, Grad-CAM provides transparency. If the AI highlights the lesion, the farmer knows it's reliable. If it highlights a chicken in the background, they know to ignore it.",
                explanation: "Grad-CAM is like 'showing your work' in a math test. It doesn't just give the answer; it shows HOW it got there. This 'Explainability' is the key to making farmers trust a technology they can't see inside of."
            },
            {
                id: 'e12',
                text: "You mentioned the billion-peso impact. How does detection actually save that money, Sir?",
                type: 'logic',
                weakness: 'chart',
                response: "Actually, Sir, late detection leads to 'Total Tree Loss.' Since a coconut tree takes 7 years to mature, losing one tree is a multi-year loss of investment. Early detection preserves the farmer's capital.",
                explanation: "Losing a mature tree is like losing a small factory. You can't just replace it tomorrow—it takes 7 years to 'rebuild.' By catching the disease early, the AI keeps the 'factory' running, protecting the farmer's long-term income and our national export revenue."
            }
        ]
    }
];

export const CARDS = [
    { id: 'stratified', name: 'Stratified Split', type: 'method', cost: 2, dmg: 35, desc: 'Balance local and foreign data classes.' },
    { id: 'augment', name: 'RandAugment', type: 'method', cost: 1, dmg: 25, desc: 'Add distortions to prevent memorization.' },
    { id: 'expert', name: 'Lit. Review', type: 'method', cost: 3, dmg: 45, desc: 'Validate pathology using research.' },
    { id: 'limitations', name: 'Scope & Lim.', type: 'method', cost: 1, dmg: 30, desc: 'Define the boundaries of the study.' },
    { id: 'linear', name: 'Linear Attention', type: 'tech', cost: 2, dmg: 35, desc: 'Simplify math for faster mobile speed.' },
    { id: 'gpu_boost', name: 'NVIDIA T4', type: 'tech', cost: 4, dmg: 70, desc: 'Use cloud GPUs for heavy training.' },
    { id: 'threshold', name: 'Softmax Gate', type: 'deploy', cost: 1, dmg: 30, desc: 'Reject low confidence predictions.' },
    { id: 'tflite', name: 'Int8 Quantization', type: 'deploy', cost: 2, dmg: 35, desc: 'Optimize model for battery efficiency.' },
    { id: 'chart', name: 'F1 Score Table', type: 'logic', cost: 1, dmg: 20, desc: 'Show per-class performance metrics.' },
    { id: 'advisor_card', name: 'Consult Mentor', type: 'special', cost: 4, dmg: 0, desc: 'Get advice on the best counter.' },
    { id: 'cleverhans', name: 'Grad-CAM Proof', type: 'visual', cost: 4, dmg: 60, special: 'heatmap', desc: 'Prove model focus on lesions.' },
    { id: 'arch_build', name: 'Block Logic', type: 'tech', cost: 3, dmg: 50, special: 'arch', desc: 'Explain the local-global fusion.' },
    { id: 'coffee', name: 'Drink Coffee', type: 'heal', cost: 0, heal: 30, desc: 'Restore Credibility and Focus.' }
];

export const ICONS = {
    method: '📜',
    tech: '⚡',
    visual: '👁️',
    deploy: '🚀',
    logic: '📈',
    heal: '☕',
    special: '👴',
    refresh: '🔄'
};

export const NONSENSE_PHRASES = [
    "Actually Sir, the latent manifold optimization... uh... basically it depends on the cloud.",
    "As seen in our study, the blockchain integration of the leaves... basically it works.",
    "We used a non-linear heuristic to... uh... fix the color of the coconut trees.",
    "The synergistic hyperparameter tuning... basically it's because of the dataset.",
    "Implementing a recursive back-propagation... uh... we'll just check that in the next revision, Sir.",
    "With regards to that, Sir, the model just knows because we used a lot of epochs.",
    "The data was normalized using a proprietary vibes-based coefficient, Sir.",
    "Actually, the Transformer's self-attention is basically just the model overthinking, which is good.",
    "We believe the 99% accuracy is a result of the model's high emotional intelligence toward the leaves.",
    "The loss function reached a local minimum because it was tired of training, Sir.",
    "Sir, the kernel size was chosen based on the average size of a coconut macapuno.",
    "Actually, the pruning was done manually using a digital bolo, Sir.",
    "The gradient descent was conducted at a very steep angle to save time.",
    "We addressed the domain shift by rotating the monitor 180 degrees during inference."
];

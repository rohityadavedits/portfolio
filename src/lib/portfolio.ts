import portfolioImages from "./portfolio-images.json";
import { portfolioContentId, portfolioContentSchema } from "./db/portfolio-models";

const experience = [
  {
    "role": "Video Editor & AI Content Creator",
    "company": "MindLyft AI",
    "location": "Pune",
    "startMonth": "2025-09",
    "isCurrent": true,
    "summary": "Role managing diverse video production, educational content editing, and generative AI video creation for digital and social media platforms.",
    "responsibilities": [
      "Edited podcasts, lectures, explainer videos, and educational content alongside social media AI videos",
      "Created original AI-generated videos using advanced generative AI tools",
      "Applied strong storytelling, pacing, sound design, and motion graphics to enhance viewer engagement",
      "Delivered platform-optimized exports and managed structured post-production workflows"
    ]
  },
  {
    "role": "Video Editor & Motion Graphic Designer",
    "company": "Innothoughts Systems Pvt Ltd",
    "location": "Pune",
    "startMonth": "2025-10",
    "isCurrent": false,
    "summary": "Full-time role managing video production and dynamic motion graphics for diverse digital platforms.",
    "responsibilities": [
      "Edited promotional videos, commercials, social media content, YouTube videos, short films and corporate presentations",
      "Strong understanding of storytelling, pacing, color grading, sound design, and motion graphics",
      "Managed end-to-end post-production workflows including footage organization, rough cuts, and final edits",
      "Exported optimized content for multiple platforms and managed digital asset organization"
    ]
  },
  {
    "role": "Video Editor Intern",
    "company": "Yellow Shutter Media",
    "location": "Pune",
    "startMonth": "2025-02",
    "isCurrent": false,
    "summary": "6-month paid internship focused on professional video editing workflows and media production.",
    "responsibilities": [
      "Demonstrated expertise in editing promotional videos, documentaries, and commercials for clients",
      "Developed and implemented creative strategies to maximize visual appeal of videos",
      "Collaborated with clients to refine concepts and ensure timely delivery",
      "Created engaging storytelling through precise cuts, transitions, sound design, and motion graphics"
    ],
    "endMonth": "2025-08"
  },
  {
    "role": "Freelance Video Editor",
    "company": "Independent",
    "startMonth": "2024-01",
    "isCurrent": false,
    "summary": "Conducted freelance video editing projects for various clients, delivering high-quality visual content.",
    "responsibilities": [
      "Edited video for various clients",
      "Created engaging visual effects and transitions",
      "Deliver final videos within deadline",
      "Managed multiple projects simultaneously"
    ],
    "endMonth": "2025-08"
  }
];

const education = [
  {
    "institution": "Dr. D. Y. Patil Arts, Commerce & Science College, Pune",
    "description": "Graduation focused on media and entertainment production.",
    "qualification": "B.Voc in Media and Entertainment",
    "startYear": 2022,
    "endYear": 2025
  },
  {
    "institution": "Tron Animation, Pune",
    "description": "Specialized training in VFX compositing and industry-standard workflows.",
    "qualification": "VFX Compositing Course",
    "startYear": 2024
  },
  {
    "institution": "Dr. D. Y. Patil Junior College, Pune",
    "description": "Maharashtra State Board of Secondary & Higher Secondary Education, Pune",
    "qualification": "12th Std (HSC) - Commerce",
    "startYear": 2020,
    "endYear": 2021
  },
  {
    "institution": "Kantilal Khinwasara English Medium School, Pune",
    "description": "Maharashtra State Board of Secondary & Higher Secondary Education, Pune",
    "qualification": "10th Std (SSC)",
    "startYear": 2018,
    "endYear": 2019
  }
];

export const starterProjects = [
  {
    "fileName": "01_Booking_Engine_d2_Motion.mp4",
    "title": "Booking Engine Ad",
    "category": "Motion graphics",
    "description": "A dynamic promotional showcase for a complex SaaS booking platform.",
    "contribution": "Built high-end motion graphics from wireframes, synchronized rhythmic transitions, and handled the full narrative pacing to make technical features feel exciting.",
    "isVertical": false
  },
  {
    "fileName": "02_IMG_4713.mp4",
    "title": "IMG 4713",
    "category": "Video editing",
    "description": "A video from Rohit’s editing portfolio."
  },
  {
    "fileName": "03_Brickfolio_V1.mp4",
    "title": "Real Estate Project Expo",
    "category": "Video editing",
    "description": "A festive promotional explainer for Brickfolio’s Global Property Expo 2025.",
    "contribution": "Blended visuals seamlessly with dynamic edits, rhythmic pacing, and energetic audio to build momentum and drive strong audience engagement.",
    "isVertical": true
  },
  {
    "fileName": "04_ad s.mp4",
    "title": "Ad Edit",
    "category": "Video editing",
    "description": "An advertising edit from Rohit’s portfolio."
  },
  {
    "fileName": "05-AI skill gap.mp4",
    "title": "AI Skill Gap",
    "category": "Motion graphics",
    "description": "An explainer about the AI skills gap."
  },
  {
    "fileName": "06-Turn your prompts into 3D scenes by connecting Claude AI directly to Blender in under 40 seconds.mp4",
    "title": "Claude AI to Blender",
    "category": "Motion graphics",
    "description": "A short walkthrough of turning prompts into 3D scenes by connecting Claude AI to Blender."
  },
  {
    "fileName": "07_real_estate.mp4",
    "title": "Real Estate Informative Video",
    "category": "Video editing",
    "description": "An informative video by NoBrokerage.com explaining freehold vs. leasehold properties.",
    "contribution": "Produced engaging, fast-paced content using motion graphics and B-roll while maintaining strong brand consistency.",
    "isVertical": false
  },
  {
    "fileName": "08_Dr.Namita_Anoac-H & Constac_.mp4",
    "title": "Anoac-H & Constac",
    "category": "Video editing",
    "description": "A pharmaceutical product advertisement designed for clarity and clinical trust.",
    "contribution": "Edited raw interview and B-roll footage into a coherent medical explainer, using clean motion overlays to highlight key performance data and benefits.",
    "isVertical": true
  },
  {
    "fileName": "09_card_1_Motion.mp4",
    "title": "Digital Card Ad",
    "category": "Motion graphics",
    "description": "A premium 2D motion design piece for a financial technology product.",
    "contribution": "Managed the 2D lighting, texturing, and camera movement to create a photorealistic reveal of a high-end metal card from basic 2D assets.",
    "isVertical": false
  },
  {
    "fileName": "10_Simplified_logos_RAW_V1.mp4",
    "title": "Simplified Logos",
    "category": "Motion graphics",
    "description": "A project featuring simplified logo designs."
  },
  {
    "fileName": "11_Dr.Priyanka_Indigestion-Kit_English_.mp4",
    "title": "Indigestion Kit Product Ad",
    "category": "Video editing",
    "description": "A professional commercial explainer for a digital healthcare product line.",
    "contribution": "Orchestrated the full post-production workflow, including detailed motion graphic call-outs, audio clean-up, and localized graphic text overlays.",
    "isVertical": false
  },
  {
    "fileName": "12_Makeup_Short_EDIT.mp4",
    "title": "OhBeauty Promo",
    "category": "Video editing",
    "description": "A social media short showcasing the brand’s mobile interface, key beauty categories, and discounts.",
    "contribution": "Crafted a fast-paced vlog-style edit with dynamic overlays, smooth UI visuals, refined color grading, and balanced sound for an engaging promo.",
    "isVertical": true
  }
];

function hostedImage(path: keyof typeof portfolioImages, alt = "") {
  return { ...portfolioImages[path], alt };
}

export function starterContent(updatedAt: Date) {
  return portfolioContentSchema.parse({
    _id: portfolioContentId,
    hero: {
      name: "Rohit Yadav",
      headline: "Creative",
      headlineAccent: "visual artist.",
      summary: "Video editor, motion designer and VFX compositor. I turn raw footage and complex ideas into stories made to be watched.",
      roles: ["Video editor", "Motion designer", "VFX compositor"],
      location: "Pune, India",
      background: hostedImage("hero-bg.jpg"),
    },
    resume: { isVisible: true, file: { source: "local", url: "/rohit-yadav-resume.pdf" } },
    work: {
      isVisible: true, heading: "Selected work.",
      summary: "Commercials, social reels and explainers across editing and motion design.",
    },
    about: {
      isVisible: true, heading: "I’m Rohit Yadav.",
      paragraphs: [
        "I’m a Pune-based video editor and visual artist with over two years of experience making content for digital and marketing platforms.",
        "I work across editing, animation and compositing, combining Adobe Creative Suite with tools such as Runway, Google Veo and Topaz Video AI.",
      ],
      portrait: hostedImage("profile.png", "Portrait of Rohit Yadav"),
      specialties: [
        { title: "Video editing", description: "Story structure, pacing, color and sound for commercials, explainers and social videos." },
        { title: "Motion design", description: "Animated typography, interface graphics and title sequences that clarify complex ideas." },
        { title: "VFX compositing", description: "Combining live-action footage and digital elements into a coherent frame." },
      ],
    },
    experience: { isVisible: true, items: experience },
    education: { isVisible: true, items: education },
    toolkit: {
      isVisible: true,
      items: [
        { name: "Adobe Premiere Pro", category: "Editing", icon: hostedImage("softwareicons/premiere.svg") },
        { name: "Adobe After Effects", category: "Motion design", icon: hostedImage("softwareicons/after_effects.svg") },
        { name: "Nuke", category: "Compositing", icon: hostedImage("softwareicons/nuke.png") },
        { name: "Adobe Photoshop", category: "Design", icon: hostedImage("softwareicons/photoshop.svg") },
        { name: "Autodesk Maya", category: "3D", icon: hostedImage("softwareicons/maya.svg") },
        { name: "Adobe Audition", category: "Audio", icon: hostedImage("softwareicons/audition.svg") },
      ],
    },
    contact: {
      isVisible: true, heading: "Let’s connect.",
      summary: "Have a film, commercial or digital project in mind?",
      email: "rohityadav3042@gmail.com", phone: "+91 93596 33669",
      location: "Pune, Maharashtra, India",
      socialLinks: [
        { label: "LinkedIn", url: "https://www.linkedin.com/in/rohit-yadav-51a566251" },
        { label: "Instagram", url: "https://www.instagram.com/_rohittt_49" },
      ],
    },
    updatedAt,
  });
}

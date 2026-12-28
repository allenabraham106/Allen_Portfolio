import { site } from "../config";
import { watonomous } from "./watonomous";

/**
 * Experience and projects. `teaser` is the line on the card.
 * `paragraphs` and everything else show in the window that opens when you click it.
 * A role with `work` also shows those projects on its card, and as tabs in its window.
 */

/** Shown as photo squares. The first one is the wide one. */
export const experience = [
  {
    slug: "watonomous",
    title: "Humanoid Director",
    org: "WATonomous",
    dates: "May 2026 to now",
    teaser: "Leading 40+ members building Pioneer, on the way to Canada's first undergraduate humanoid.",
    paragraphs: [
      "I lead 40+ members across perception, controls, robot learning and mechanical, and set the roadmap for Pioneer.",
      "My own work is mostly perception and robot learning. Each tab is one piece of it.",
    ],
    image: "images/pioneer-team.jpg",
    position: "50% 68%",
    alt: "The Pioneer team around the humanoid, holding a Pioneer Humanoid banner outside the Sedra Student Design Centre",
    // The window shows these instead of the card's photo
    media: {
      type: "photos",
      label: "Pioneer team photos",
      photos: [
        {
          src: "images/pioneer-team-f26.jpg",
          alt: "The Pioneer team gathered around the humanoid with a signed Pioneer Humanoid banner, outside the Sedra Student Design Centre",
          caption: "Fall 2026 final team photo.",
          width: 1600,
          height: 1066,
        },
        {
          src: "images/pioneer-openai.jpg",
          alt: "Two presenters in black WATonomous hoodies beside a slide titled Perception, with the Pioneer humanoid on its hoist next to them",
          caption: "Presenting Pioneer at WATO x OpenAI.",
          width: 1600,
          height: 1066,
        },
        {
          src: "images/pioneer-demo.jpg",
          alt: "WATonomous members showing Pioneer, on its hoist, to Mary Wells, Dean of Engineering at the University of Waterloo",
          caption: "Showing Pioneer to Mary Wells, Dean of Engineering.",
          width: 1600,
          height: 1066,
        },
      ],
    },
    link: site.docsUrl,
    linkLabel: "Learn more about the Pioneer humanoid",
    work: watonomous,
  },
  {
    slug: "mars-rover",
    title: "Robotics Software Developer Intern",
    org: "University of Waterloo Robotics Team",
    dates: "May to August 2026",
    teaser: "Making the Mars rover's arm safe to drive.",
    paragraphs: [
      "I built and maintained the teleoperation and E-stop safety software for the rover's 6-DOF arm, and added motion planning with MoveIt2.",
    ],
    tools: "ROS2, ros2_control, MoveIt2, Docker, CAN",
    image: "images/uw-robotics-team.jpg",
    alt: "The robotics team behind their Mars rover at night under purple light",
    position: "46% 50%",
  },
  {
    slug: "formula-electric",
    title: "Firmware Developer",
    org: "University of Waterloo Formula Electric",
    dates: "September 2025 to May 2026",
    teaser: "Keeping an electric race car cool.",
    paragraphs: [
      "I wrote the real-time cooling control. It runs on an STM32 and talks to the rest of the car over CAN. Python tests check it on the real hardware.",
    ],
    tools: "C, FreeRTOS, STM32, CAN, Python",
    image: "images/formula-electric.png",
    alt: "The Formula Electric race car from behind, with a Canadian flag on its wing",
    position: "45% 50%",
  },
  {
    slug: "forge-robotics",
    title: "Design Team Lead",
    org: "FORGE Robotics, FRC 4421",
    dates: "May 2023 to June 2025",
    teaser: "Where I started: robot parts, CAD and competitions.",
    paragraphs: [
      "I 3D printed and refined parts for our competition robots, and ran CAD workshops for 20+ younger students.",
      "We ranked in the top 20 nationally and qualified for the FIRST Robotics World Championship.",
    ],
    tools: "OnShape, Fusion 360, SolidWorks",
    image: "images/forge-robotics.png",
    alt: "FORGE members around their competition robot, number 4421",
    position: "35% 50%",
  },
];

export const projects = [
  {
    slug: "crowd-navigation",
    title: "Real-time crowd navigation",
    teaser: "A robot that steers around people.",
    video: "projects/sort-mpc-nav.mp4",
    // A short, small cut that loops on the card
    card: { video: "projects/sort-mpc-nav-card.mp4", poster: "projects/sort-mpc-nav-card.jpg" },
    image: "projects/sort-mpc-nav.jpg",
    alt: "Crowd navigation demo",
    paragraphs: [
      "SORT tracks the people around the robot, and an MPC planner picks a path around them. The robot is simulated.",
      "Person detection runs on a Jetson AGX Xavier, where TensorRT cut it from 38.1 to 20.7 ms per frame.",
    ],
    tools: "ROS2, C++, Python",
    link: "https://github.com/allenabraham106/sort-mpc-nav",
    linkLabel: "Code on GitHub",
  },
  {
    slug: "farm-drone",
    title: "Drone path planner for farms",
    teaser: "Flight plans that follow the crops.",
    video: "projects/farm-drone.mp4",
    image: "projects/farm-drone.jpg",
    alt: "The planner flying a drone across a field map, keeping to the green high-yield areas",
    card: { video: "projects/farm-drone.mp4", poster: "projects/farm-drone.jpg" },
    paragraphs: [
      "A UNet segments the field at 36 FPS, then a yield-weighted A* plans the flight, for 11 to 25% more crop yield per cell.",
    ],
    tools: "Python",
    link: "https://github.com/allenabraham106/Drone-Agriculture",
    linkLabel: "Code on GitHub",
  },
  {
    slug: "line-tracking-robot",
    title: "Line-tracking robot",
    teaser: "Follows a line, and finds it again when lost.",
    image: "projects/super-mega-robot.png",
    alt: "The line-tracking robot",
    paragraphs: ["It follows coloured lines, recovers when it loses them, and works out where it is again. Built for UTRA."],
    tools: "C++, Python",
    link: "https://devpost.com/software/goon-machine",
    linkLabel: "See it on Devpost",
  },
];

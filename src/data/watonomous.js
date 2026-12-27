/**
 * What I worked on as Humanoid Co-director, in display order. Shown inside that role's card and window.
 * Keep the numbers and their limits together: each `limit` line says what a result does not show.
 */
export const watonomous = [
  {
    slug: "pioneer-slam",
    title: "Pioneer SLAM",
    summary: "How the humanoid will know where it is, from one depth camera and a gyro.",
    media: {
      type: "video",
      src: "projects/pioneer-slam.mp4",
      poster: "projects/pioneer-slam.jpg",
      label: "Pioneer SLAM film, 52 seconds",
      caption: "Recorded on a race car driving through a real building.",
    },
    paragraphs: [
      "This is a team project. I built the visual tracking, which works out how the camera moved from one frame to the next.",
      "On a recorded 177 m drive, the path came out 1.64 m RMS from the LiDAR reference.",
    ],
    limit: "Computed offline on a race car recording. It is not running live on the humanoid yet.",
    tools: "XFeat, LighterGlue, GTSAM, ROS2",
  },
  {
    slug: "pioneer-home",
    title: "PioneerHome",
    summary: "Walk through a room with an iPhone and get a map a robot can use.",
    media: {
      type: "video",
      src: "projects/pioneer-home-demo.mp4",
      poster: "projects/pioneer-home-demo.jpg",
      label: "PioneerHome demo, 1 minute 43 seconds",
      caption: "The full demo, 1:43 with sound. The robot's walk is animated.",
    },
    paragraphs: [
      "I built the pipeline that turns iPhone video into a 3D mesh and a map the robot can navigate with.",
      "The phone can also find itself in an old scan. On a dim evening walk through a daytime map it placed 93% of frames, against 20% for SIFT matching.",
    ],
    limit: "The robot's walk is animated. The maps are not on the real humanoid yet.",
    tools: "Python, Swift, MuJoCo, Nav2",
    link: "https://github.com/allenabraham106/3D-reconstruction-by-iphone",
    linkLabel: "Code on GitHub",
  },
  {
    slug: "pioneernet",
    title: "PioneerNet",
    position: "0 50%",
    summary: "A vision encoder that gives robot policies a sense of depth as well as colour.",
    media: {
      type: "rooms",
      loop: true,
      src: "projects/pioneernet-vs-dinov3.mp4",
      poster: "projects/pioneernet-vs-dinov3.jpg",
      ratio: "1280 / 590",
      label: "Side by side in simulation: the PioneerNet policy inserts the peg, the DINOv3 policy never grasps it",
      caption: "Two rooms neither encoder was trained in, same layout. PioneerNet wins 68% of these on average, not every one.",
      rooms: [
        { src: "projects/pioneernet-living-room.jpg", name: "Living room" },
        { src: "projects/pioneernet-warehouse.jpg", name: "Warehouse" },
        { src: "projects/pioneernet-outdoors.jpg", name: "Outdoors" },
        { src: "projects/pioneernet-kitchen.jpg", name: "Kitchen" },
      ],
    },
    paragraphs: [
      "I distilled an 86M-parameter RGB-D encoder from two teachers: DINOv2 for colour and DeFM for depth.",
      "In the scene the policy trained in, it is close to DINOv3 on peg insertion, 84% against 77%. In four places neither had seen, it still succeeds 68% of the time. DINOv3 drops to 0%.",
    ],
    limit: "Peg insertion only, in simulation. It has not been tested on the real robot.",
    tools: "PyTorch, DINOv2, DINOv3 and DeFM",
    link: "https://huggingface.co/spiffy106/pioneernet",
    linkLabel: "Weights on Hugging Face",
  },
  {
    slug: "whole-body-reaching",
    title: "Whole-body reaching",
    summary: "One policy that puts the hands on target while the body keeps its balance.",
    media: {
      type: "video",
      loop: true,
      src: "projects/whole-body-reach.mp4",
      poster: "projects/whole-body-reach.jpg",
      ratio: "3 / 1",
      label: "Simulated Pioneer robots reaching for coloured points with both hands",
      caption: "Blue is the left hand's target, orange is the right's. Simulation only.",
    },
    paragraphs: [
      "I trained one PPO policy that drives 25 joints. Both hands chase new points every 4 seconds while the legs keep the robot standing.",
      "The median hand error is 0.4 cm, and 93% of robots stayed up for 20 seconds while being shoved at 0.5 m/s.",
    ],
    limit: "This is simulation only.",
    tools: "Isaac Lab, PPO",
  },
  {
    slug: "perception-and-teleop",
    title: "Perception and teleop",
    summary: "The plumbing that lets the robot see things, and lets us drive its arms.",
    media: {
      type: "video",
      loop: true,
      src: "projects/birdie-tracking.mp4",
      poster: "projects/birdie-tracking.jpg",
      ratio: "16 / 9",
      label: "A badminton rally in a gym, with a yellow ring following the birdie and a line showing its path",
      caption: "Tracking the birdie through a rally. The line is where it has just been.",
    },
    paragraphs: [
      "I built ROS2 nodes that find a badminton birdie in 3D, track human pose and run the wrist camera.",
      "I also worked on driving both arms from a Quest 2 headset, with an arm solver running at 100 Hz.",
    ],
    tools: "ROS2, RTMPose, RealSense D455, Quest 2",
  },
];

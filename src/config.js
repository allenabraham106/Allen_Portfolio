// Edit your details here. Everything on the site reads from this file and src/data/.

export const site = {
  name: "Allen Abraham",
  // Filename in public/, or a full URL
  resumeUrl: "Allen_Resume_Robotics.pdf",
  docsUrl: "https://pioneerhumanoid.ca/",
};

export const social = [
  { href: "https://github.com/allenabraham106", label: "GitHub" },
  { href: "https://www.linkedin.com/in/allenabraham106/", label: "LinkedIn" },
  { href: "https://x.com/allenk_Abraham", label: "X" },
];

/**
 * The photo strip on the home page.
 * To add one: drop the file in public/images/ and add a line here.
 */
export const photos = [
  {
    src: "images/pioneer-humanoid.jpg",
    alt: "The Pioneer humanoid hanging from a hoist in the workshop",
    caption: "Pioneer, on the hoist",
    width: 900,
    height: 1318,
  },
  {
    src: "images/uw-robotics-team.jpg",
    alt: "The Waterloo robotics team behind their Mars rover at night under purple light",
    caption: "Rover night mission with the UW Robotics Team",
    width: 1600,
    height: 1200,
  },
  {
    src: "images/watonomous-humanoid.jpg",
    alt: "A Pioneer robot arm and camera on a stand outside the engineering building",
    caption: "One arm, out for some air",
    width: 1031,
    height: 1543,
  },
  {
    src: "images/forge-robotics.png",
    alt: "FORGE Robotics members around their competition robot, number 4421",
    caption: "FORGE, FRC 4421",
    width: 1024,
    height: 774,
  },
];

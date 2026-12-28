import { siGithub, siInstagram, siX } from "simple-icons";
import type { SocialIcon } from "@/data/site";

/** 24 x 24 outlines that SocialIcons extrudes. simple-icons no longer ships LinkedIn, so that one is drawn here. */
export const socialPaths: Record<SocialIcon, { path: string; color: string }> = {
  github: { path: siGithub.path, color: "#1c1c20" },
  linkedin: {
    path: "M2 0H22A2 2 0 0 1 24 2V22A2 2 0 0 1 22 24H2A2 2 0 0 1 0 22V2A2 2 0 0 1 2 0ZM5.3 3.3A2.1 2.1 0 1 0 5.3 7.5A2.1 2.1 0 1 0 5.3 3.3ZM3.5 9H7.1V20.5H3.5ZM9.4 9H12.9V10.6C13.5 9.6 14.7 8.7 16.4 8.7C20 8.7 20.6 11.1 20.6 14.2V20.5H17V14.9C17 13.5 17 11.8 15.1 11.8C13.3 11.8 13 13.3 13 14.8V20.5H9.4Z",
    color: "#0a66c2",
  },
  x: { path: siX.path, color: "#1c1c20" },
  instagram: { path: siInstagram.path, color: "#f0277d" },
};

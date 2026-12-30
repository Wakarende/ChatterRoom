import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { generateRoomKey } from "@chatterroom/crypto";
import { LandingStage } from "../components/landing/LandingStage";
import { MobileLanding } from "../components/landing/mobile/MobileLanding";
import {
  DESKTOP_LANDING,
  useMediaQuery,
} from "../components/landing/useMediaQuery";

/**
 * Generates a random room ID.
 * @returns A short random room identifier
 */
const generateRoomId = (): string => {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

/**
 * Builds the path for a freshly created room.
 *
 * The room key is 32 random bytes encoded as 43 unpadded base64url
 * characters (`generateRoomKey()`, #57/#60) and carried in the URL hash
 * fragment, so it is never sent to the server. The room side
 * (`resolveRoomKey` in `useCrypto`) accepts this format as well as legacy
 * 64-char hex links.
 *
 * @returns A `/room/<id>#<base64url-key>` path
 */
export const createRoomPath = async (): Promise<string> => {
  const roomId = generateRoomId();
  const key = await generateRoomKey();
  return `/room/${roomId}#${key}`;
};

/**
 * Landing page component.
 * Provides a "Create Room" button that generates a new room with a
 * cryptographic key embedded in the URL hash fragment.
 */
export const Home: React.FC = () => {
  const navigate = useNavigate();

  // Current landing page section (0 = hero, 1 = About, 2 = Features, 3 = Tech stack, 4 = Crew)
  const [section, setSection] = useState(0);

  // Full-screen sections require both the minimum viewport width and height.
  const desktop = useMediaQuery(DESKTOP_LANDING);

  const handleCreateRoom = async () => {
    navigate(await createRoomPath());
  };

  return desktop ? (
    <LandingStage
      section={section}
      onNavigate={setSection}
      onCreateRoom={handleCreateRoom}
    />
  ) : (
    <MobileLanding onCreateRoom={handleCreateRoom} />
  );
};
"use client";

import { useRef, useState, useEffect } from "react";
import ReactPlayer from "react-player";
import { videoApi } from "@/lib/api";

interface VideoPlayerProps {
  url: string;
  thumbnail?: string;
  title?: string;
  videoId?: string;
}

export default function VideoPlayer({ url, thumbnail, title, videoId }: VideoPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [viewRecorded, setViewRecorded] = useState(false);
  const [watchedSeconds, setWatchedSeconds] = useState(0);
  const playerRef = useRef<ReactPlayer>(null);

  const handleProgress = (state: { playedSeconds: number }) => {
    setWatchedSeconds(state.playedSeconds);
    if (!viewRecorded && state.playedSeconds >= 15 && videoId) {
      videoApi.recordView(videoId, Math.round(state.playedSeconds)).catch(() => {});
      setViewRecorded(true);
    }
  };

  return (
    <div className="relative w-full video-aspect bg-black rounded-xl overflow-hidden">
      <ReactPlayer
        ref={playerRef}
        url={url}
        light={thumbnail}
        width="100%"
        height="100%"
        controls
        playing={playing}
        onClickPreview={() => setPlaying(true)}
        onProgress={handleProgress}
        config={{
          file: {
            attributes: {
              controlsList: "nodownload",
              title: title || "Video",
            },
          },
        }}
        style={{ position: "absolute", top: 0, left: 0 }}
      />
    </div>
  );
}

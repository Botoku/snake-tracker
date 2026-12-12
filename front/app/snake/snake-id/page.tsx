"use client";
import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import FeedingForm from "@/components/snakes/FeedingForm";
import { Feeding, Snake } from "@/lib/types";
import {
  FoodSVG,
  RegurgitationSVG,
  RejectedSVG,
} from "@/components/general-ui/SVG";
import SnakePageInfoHero from "@/components/snakes/SnakePageInfoHero";
import SnakeFeedingLogs from "@/components/snakes/SnakeFeedingLogs";

const SnakePage = () => {
  const params = useSearchParams();
  const snakeId = params.get("snakeId");
  const [feedingData, setFeedingData] = useState<Feeding[] | null>(null);
  const [snakeInfo, setSnakeInfo] = useState<Snake | null>(null);
  const [errorInfo, setErrorInfo] = useState<string | null>(null);

  const handleFeedingCreated = (feeding: Feeding) => {
    setFeedingData((currentFeedings) =>
      [...(currentFeedings ?? []), feeding].sort(
        (a, b) =>
          new Date(a.feeding_date).getTime() -
          new Date(b.feeding_date).getTime(),
      ),
    );
  };

  console.log(snakeId, "ID");

  const controller = new AbortController();
  const signal = controller.signal;

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!snakeId) return;
        setErrorInfo(null);
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/snakes/feedings/${snakeId}`,
          { credentials: "include", signal },
        );

        const data = await res.json();
        setFeedingData(data);
        console.log(data);
      } catch (error) {
        setErrorInfo("Error fetching snakes");
      }
    };
    fetchData();
    return () => {
      controller.abort;
    };
  }, [snakeId]);

  useEffect(() => {
    const getInfo = async () => {
      setErrorInfo(null);

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL!}/snakes/snake/${snakeId}`,
          { signal },
        );

        if (!res.ok) throw new Error("Error getting snake info");
        const data = await res.json();
        setSnakeInfo(data);
        console.log(data);
      } catch (error) {
        console.log(error);
      }
    };

    getInfo();
    return () => {
      controller.abort;
    };
  }, [snakeId]);
  if (errorInfo)
    return (
      <div>
        <p>Something went wrong please try again!</p>
      </div>
    );

  return (
    <Suspense fallback={<p>Loading...</p>}>
      <div className="w-[90%] mx-auto pt-10">
        {/* TODO: ADD functionality for uploading and displaying images */}
        <SnakePageInfoHero info={snakeInfo || null} />
        <FeedingForm onFeedingCreated={handleFeedingCreated} />
        <SnakeFeedingLogs feedingData={feedingData} />
      </div>
    </Suspense>
  );
};

export default SnakePage;

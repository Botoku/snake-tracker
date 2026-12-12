"use client";
import { useSnakeListStore, useUserInfoStore } from "@/lib/Store";
import { Snake } from "@/lib/types";
import Link from "next/link";
import React, { useEffect, useState } from "react";

const SnakeList = () => {
  const user = useUserInfoStore((state) => state.user);
  const addSnakesToStore = useSnakeListStore((state) => state.setSnakes);
  const deleteSnakeFromStore = useSnakeListStore((state) => state.deleteSnake);
  const snakes = useSnakeListStore((state) => state.snakes);
  // const [snakes, setSnakes] = useState<Snake[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [snakeToDelete, setSnakeToDelete] = useState<null | Snake>(null);
  const [errorInfo, setErrorInfo] = useState<string | null>(null);
  const [deleteErrorInfo, setDeleteErrorInfo] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    // if (!user?.id) return;

    const fetchSnakes = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/snakes/${user.id}`,
          { credentials: "include" },
        );
        if (!res.ok) {
          setErrorInfo("something went wrong while fetching snakes!");
          return;
        }
        const data = await res.json();
        // setSnakes(data);
        addSnakesToStore(data);
      } catch (error) {
        console.error("Failed to fetch snakes:", error);
        setErrorInfo("something went wrong while fetching snakes!");
      } finally {
        setLoading(false);
      }
    };

    fetchSnakes();
  }, [user?.id]);

  const handleSnakeDelete = (snake: Snake) => {
    // brings up popup before snake delete confirmation
    setErrorInfo(null);
    setSnakeToDelete(snake);
  };

  const confirmSnakeDelete = async (snakeId: number) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/snakes/snake/${snakeId}`,
        { method: "DELETE", credentials: "include" },
      );
      if (res.ok) {
        console.log("snake deleted successfully");
        deleteSnakeFromStore(snakeId);
        setSnakeToDelete(null);
      } else {
        setDeleteErrorInfo("failed to delete snake");
      }
    } catch (error) {
      console.log(error);
      setDeleteErrorInfo("failed to delete snake");
    }
  };

  console.log(snakes);
  if (errorInfo)
    return (
      <div>
        <p>{errorInfo}</p>
      </div>
    );
    if(loading) return <p>Loading....</p>
  return (
    <div className="bg-primary-900 gap-3  grid grid-cols-1 md:grid-cols-3">
      {snakes &&
        snakes?.map((snake) => (
          <div className="bg-white p-3 rounded" key={snake.id}>
            <Link href={`/snake/snake-id?snakeId=${snake.id}`}>
              <p className="text-primary-800 text-xs">{snake.species}</p>
              <p className="text-black font-bold text-xl">{snake.name}</p>

              <div className="bg-gray-300 text-black w-1/3 p-3 rounded-md">
                <p className="text-xs">Morph</p>
                <p className="font-bold">{snake.morph}</p>
              </div>
            </Link>
            <button
              onClick={() => handleSnakeDelete(snake)}
              className="text-black"
            >
              Delete
            </button>
          </div>
        ))}

      {snakeToDelete && (
        <div className="absolute left-1/2 top-1/2 -translate-1/2 bg-white text-black w-max p-8">
          <p>Are you sure you want to delete {snakeToDelete.name}</p>
          <button onClick={() => confirmSnakeDelete(snakeToDelete.id)}>
            Yes
          </button>
          {deleteErrorInfo && <p>{deleteErrorInfo}</p>}
          <button
            onClick={() => {
              setErrorInfo(null);
              setSnakeToDelete(null);
            }}
          >
            No, Cancel Delete
          </button>
        </div>
      )}
    </div>
  );
};

export default SnakeList;

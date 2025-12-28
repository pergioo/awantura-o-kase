"use client";

import { useEffect, useState } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { fetchAllCategories } from "@/actions/allCategories";

export const CategoryDraw = ({ category }: { category: string }) => {
  const [isDrawView, setIsDrawView] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<null | string>(null);
  const [isSpinned, setIsSpinned] = useState(false);
  const [categories, setCategories] = useState<null | string[]>(null);
  const x = useMotionValue(0);

  useEffect(() => {
    if (
      !category ||
      category === currentCategory ||
      !categories ||
      categories.length === 0
    )
      return;

    const targetIndex = categories.findIndex((cat) => cat === category);
    if (!targetIndex) return;

    setCurrentCategory(category);
    setIsDrawView(true);
    setIsSpinned(false);

    const itemWidth = 194;
    const randomOffset = (Math.random() - 0.5) * itemWidth * 0.8;
    const fullCycles = 8;
    const positionIndex = fullCycles * categories.length + targetIndex;
    const viewportWidth = window.innerWidth;
    const baseTarget = positionIndex * itemWidth + itemWidth / 2;
    const targetX = -(baseTarget + randomOffset) + viewportWidth / 2;

    x.set(0);

    animate(x, targetX, {
      duration: 14,
      ease: [0.0, 0.0, 0.01, 1],
      onComplete: () => {
        setIsSpinned(true);
        setTimeout(() => {
          setIsDrawView(false);
        }, 3000);
      },
    });
  }, [category, currentCategory, categories]);

  useEffect(() => {
    const fetchCats = async () => {
      const cats = await fetchAllCategories();
      setCategories(cats.map((cat) => cat.title));
    };
    fetchCats();
  }, []);

  const repeatedCategories = Array.from(
    { length: 30 },
    () => categories
  ).flat();

  if (!isDrawView) return <></>;

  return (
    <div className="fixed w-full h-screen bg-gray-100 z-50 inset-0">
      <div className="absolute inset-0 overflow-hidden flex flex-col justify-center">
        {isSpinned && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1.1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="absolute left-0 right-0 top-10 text-2xl font-extrabold text-yellow-600 flex justify-center animate-pulse"
          >
            {currentCategory}
          </motion.div>
        )}

        <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-1 bg-yellow-500 z-20" />
        <motion.div className="flex items-center" style={{ x }}>
          {repeatedCategories.map((cat, index) => (
            <div
              key={`${cat}-${index}`}
              className="flex-shrink-0 w-48 mx-px h-[50vh] flex items-center justify-center bg-white"
            >
              <b className="text-center uppercase">{cat}</b>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

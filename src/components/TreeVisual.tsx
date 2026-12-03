export default function TreeVisual({
    data
}: {
    data:
        | {
              error: string;
          }
        | {
              paths: {
                  startPos: number[];
                  endPos: number[];
                  scale: number;
                  recursionLevel: number;
              }[];
              minPathX: number;
              maxPathX: number;
              minPathY: number;
              maxPathY: number;
              numRecursions: number;
          };
}) {
    if ("error" in data) {
        return (
            <div className={`w-full md:w-1/2 grid h-full place-items-center`}>
                {data.error}
            </div>
        );
    } else {
        const speciesColors = [
            {
                wood: "var(--color-yellow-900)",
                leaves: "var(--color-green-600)"
            },
            {
                wood: "var(--color-amber-950)",
                leaves: "var(--color-emerald-900)"
            },
            {
                wood: "var(--color-yellow-100)",
                leaves: "var(--color-emerald-700)"
            },
            {
                wood: "var(--color-yellow-700)",
                leaves: "var(--color-green-500)"
            },
            {
                wood: "var(--color-stone-600)",
                leaves: "var(--color-lime-600)"
            },
            {
                wood: "var(--color-yellow-950)",
                leaves: "var(--color-green-800)"
            },
            {
                wood: "var(--color-amber-950)",
                leaves: "var(--color-white)"
            },
            {
                wood: "var(--color-yellow-950)",
                leaves: "var(--color-lime-800)"
            },
            {
                wood: "var(--color-mauve-800)",
                leaves: "var(--color-pink-400)"
            },
            {
                wood: "var(--color-stone-800)",
                leaves: "var(--color-stone-400)"
            },
            {
                wood: "var(--color-yellow-900)",
                leaves: "var(--color-red-600)"
            },
            {
                wood: "var(--color-yellow-900)",
                leaves: "var(--color-orange-500)"
            },
            {
                wood: "var(--color-yellow-900)",
                leaves: "var(--color-amber-500)"
            }
        ];
        const speciesNum = true
            ? Math.floor(Math.random() * speciesColors.length)
            : 2;
        return (
            <div
                className={`w-full grid max-h-full justify-items-center items-end bg-sky-200 dark:bg-taupe-950 relative`}
            >
                <div className="w-1/2 aspect-square absolute bg-yellow-300 dark:bg-gray-300 top-0 right-0 -translate-y-3/4 rounded-full"></div>
                <svg
                    className="max-w-full max-h-full z-10"
                    viewBox={`${data.minPathX} ${data.minPathY} ${data.maxPathX - data.minPathX} ${data.maxPathY - data.minPathY}`}
                >
                    <line
                        key={-1}
                        x1={0}
                        y1={0}
                        x2={0}
                        y2={0}
                        style={{
                            stroke: `${speciesColors[speciesNum].wood}`
                        }}
                        strokeWidth={0.1}
                        strokeLinecap="square"
                    />
                    {data.paths.map(
                        ({startPos, endPos, scale, recursionLevel}, i) => (
                            <>
                                <line
                                    key={i}
                                    x1={startPos[0]}
                                    y1={startPos[1]}
                                    x2={endPos[0]}
                                    y2={endPos[1]}
                                    // className="stroke-green-500 dark:stroke-emerald-800"
                                    style={{
                                        stroke: `color-mix(in srgb, ${speciesColors[speciesNum].wood}, ${speciesColors[speciesNum].leaves} ${data.numRecursions === 1 ? 0 : 100 * Math.pow(1 - (recursionLevel - 1) / (data.numRecursions - 1), 2)}%)`
                                    }}
                                    opacity={1}
                                    // className={"stroke-[#7A9A4E]"}
                                    // opacity={Math.pow(
                                    //     1 -
                                    //         (recursionLevel - 1) /
                                    //             (numRecursions - 1),
                                    //     2
                                    // )}
                                    strokeWidth={0.1 * scale}
                                    strokeLinecap="round"
                                    // vectorEffect="non-scaling-stroke"
                                />
                            </>
                        )
                    )}
                </svg>
            </div>
        );
    }
}

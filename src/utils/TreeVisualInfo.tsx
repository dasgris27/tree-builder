import type {TreeElement} from "../types/Elements";

function pickSubBranches(
    elt: TreeElement,
    path: number[]
): {scale: number; angle: number}[] | {error: string} {
    if (elt.type === "branch") {
        return [{...elt.branchData}];
    } else if (elt.type === "group") {
        const branches = [];
        if (elt.groupData.eltsPicked === "all") {
            for (let i = 0; i < elt.groupData.eltPool.length; i++) {
                const subEltBranches = pickSubBranches(
                    elt.groupData.eltPool[i],
                    [...path, i]
                );
                if (!Array.isArray(subEltBranches)) return subEltBranches;
                branches.push(...subEltBranches);
            }
        } else {
            let numEltsPicked = 0;
            if (elt.groupData.eltsPicked === "one") {
                if (elt.groupData.eltPool.length === 0)
                    return {error: `${path.length === 0 ? "Root Element" : `Element ${path.map(index => index + 1).join(".")}`} - cannot pick one element; zero elements in pool`};
                numEltsPicked = 1;
            } else if (elt.groupData.eltsPicked === "constant") {
                if (
                    elt.groupData.eltsConst < 0 ||
                    elt.groupData.eltsConst > elt.groupData.eltPool.length
                ) {
                    return {error: `${path.length === 0 ? "Root Element" : `Element ${path.map(index => index + 1).join(".")}`} - elements constant out of bounds`};
                }
                numEltsPicked = elt.groupData.eltsConst;
            } else if (
                elt.groupData.eltsPicked === "linear" ||
                elt.groupData.eltsPicked === "triangular"
            ) {
                if (
                    elt.groupData.eltsMin < 0 ||
                    elt.groupData.eltsMin > elt.groupData.eltPool.length
                ) {
                    return {error: `${path.length === 0 ? "Root Element" : `Element ${path.map(index => index + 1).join(".")}`} - elements minimum out of bounds`};
                }
                if (
                    elt.groupData.eltsMax < 0 ||
                    elt.groupData.eltsMax > elt.groupData.eltPool.length
                ) {
                    return {error: `${path.length === 0 ? "Root Element" : `Element ${path.map(index => index + 1).join(".")}`} - elements maximum out of bounds`};
                }
                numEltsPicked =
                    Math.floor(
                        Math.random() *
                            (Math.max(
                                elt.groupData.eltsMin,
                                elt.groupData.eltsMax
                            ) -
                                Math.min(
                                    elt.groupData.eltsMin,
                                    elt.groupData.eltsMax
                                ) +
                                1)
                    ) + Math.min(elt.groupData.eltsMin, elt.groupData.eltsMax);
                if (elt.groupData.eltsPicked === "triangular") {
                    numEltsPicked +=
                        Math.floor(
                            Math.random() *
                                (Math.max(
                                    elt.groupData.eltsMin,
                                    elt.groupData.eltsMax
                                ) -
                                    Math.min(
                                        elt.groupData.eltsMin,
                                        elt.groupData.eltsMax
                                    ) +
                                    1)
                        ) +
                        Math.min(elt.groupData.eltsMin, elt.groupData.eltsMax);
                    numEltsPicked += Math.floor(Math.random() * 2);
                    numEltsPicked = Math.floor(numEltsPicked / 2);
                }
            }
            const subEltIndexes = Array.from(
                {length: elt.groupData.eltPool.length},
                (_, i) => i
            );
            while (numEltsPicked > 0) {
                const cumulativeWeights: number[] = new Array(
                    subEltIndexes.length
                ).fill(0);
                for (let i = 0; i < cumulativeWeights.length; i++) {
                    const weight =
                        elt.groupData.eltPool[subEltIndexes[i]].weight;
                    if (weight < 1 || Math.floor(weight) !== weight)
                        return {error: `${`Element ${path
                            .concat([subEltIndexes[i]])
                            .map(index => index + 1)
                            .join(".")}`} - invalid weight value`};
                    for (let j = i; j < cumulativeWeights.length; j++)
                        cumulativeWeights[j] += weight;
                }
                const num = Math.floor(
                    Math.random() *
                        cumulativeWeights[cumulativeWeights.length - 1]
                );
                let weightIndexToPick = 0;
                while (num >= cumulativeWeights[weightIndexToPick])
                    weightIndexToPick++;
                const indexToPick = subEltIndexes.splice(
                    weightIndexToPick,
                    1
                )[0];
                const subEltBranches = pickSubBranches(
                    elt.groupData.eltPool[indexToPick],
                    [...path, indexToPick]
                );
                if (!Array.isArray(subEltBranches)) return subEltBranches;
                branches.push(...subEltBranches);
                numEltsPicked--;
            }
        }
        return branches;
    } else {
        return {error: `${path.length === 0 ? "Root Element" : `Element ${path.map(index => index + 1).join(".")}`} - invalid type`};
    }
}

function generatePaths(
    rootElt: TreeElement,
    numRecursions: number,
    startPos = [0, 0],
    startAngle = 90,
    startScale = 1
): {
    startPos: number[];
    endPos: number[];
    scale: number;
    recursionLevel: number;
}[] | {error: string} {
    if (numRecursions === 0) return [];
    const paths = [];
    const endPos = [
        startPos[0] + startScale * Math.cos((startAngle * Math.PI) / 180),
        startPos[1] - startScale * Math.sin((startAngle * Math.PI) / 180)
    ];
    paths.push({
        startPos,
        endPos,
        scale: startScale,
        recursionLevel: numRecursions
    });
    const subBranches = pickSubBranches(rootElt, []);
    if (!Array.isArray(subBranches)) {
        return subBranches;
    }
    for (const subBranch of subBranches) {
        const subPaths = generatePaths(
            rootElt,
            numRecursions - 1,
            endPos,
            startAngle - subBranch.angle,
            startScale * subBranch.scale
        )
        if (!Array.isArray(subPaths)) return subPaths;
        paths.push(
            ...subPaths
        );
    }
    return paths;
}

export default function treeVisualInfo(rootElt: TreeElement, numRecursions: number) {
    const paths = generatePaths(rootElt, numRecursions);
    if (!Array.isArray(paths)) return paths;
    const minPathX = Math.min(
        ...paths.map(
            ({startPos, endPos, scale}) =>
                Math.min(startPos[0], endPos[0]) - 0.05 * scale
        )
    );
    const maxPathX = Math.max(
        ...paths.map(
            ({startPos, endPos, scale}) =>
                Math.max(startPos[0], endPos[0]) + 0.05 * scale
        )
    );
    const minPathY = Math.min(
        ...paths.map(
            ({startPos, endPos, scale}) =>
                Math.min(startPos[1], endPos[1]) - 0.05 * scale
        )
    );
    const maxPathY = Math.max(
        ...paths.map(
            ({startPos, endPos, scale}) =>
                Math.max(startPos[1], endPos[1]) + 0.05 * scale
        )
    );
    return {
        paths,
        minPathX,
        maxPathX,
        minPathY,
        maxPathY,
        numRecursions
    }
}

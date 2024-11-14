import { keysAtom, replyAtom } from "atoms"
import { useAtom } from "jotai"
import { useMemo } from "react";


const useLiveReplies = (postId?: string) => {
    const [replies] = useAtom(replyAtom)
    const [keys] = useAtom(keysAtom);

    const clean = useMemo(() => replies.sort((a, b) => a.created - b.created), [replies])

    return useMemo(() => clean
    .filter(c => c.root === postId)
    .map(c => ({...c, children: clean.filter(x => x.root === c.id)})), [clean, postId]);
}

export default useLiveReplies
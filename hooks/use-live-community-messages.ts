import {useMemo} from 'react';
import {useAtom} from 'jotai';
import {
    eventDeletionsAtom,
    publicMessagesAtom,
    channelMessageHidesAtom,
    channelUserMutesAtom,
    muteListAtom,
    keysAtom,
    communityMessagesAtom,
} from 'atoms';

const useLiveCommunityMessages = (channelId?: string) => {
    const [communityMessages] = useAtom(communityMessagesAtom);
    const [eventDeletions] = useAtom(eventDeletionsAtom);
    const [channelMessageHides] = useAtom(channelMessageHidesAtom);
    const [_channelUserMutes] = useAtom(channelUserMutesAtom);
    const [muteList] = useAtom(muteListAtom);
    const [keys] = useAtom(keysAtom);

    // accidentally muted myself -_-
    //const channelUserMutes = useMemo(() => _channelUserMutes.filter(x => x.pubkey !== keys?.pub), [_channelUserMutes, keys]);
    console.log(channelId)
    // const clean = useMemo(() => messages
    //     .filter(c => eventDeletions.find(x => x.eventId === c.id) === undefined)
    //     .filter(c => channelMessageHides.find(x => x.id === c.id) === undefined)
    //     .filter(c => channelUserMutes.find(x => x.pubkey === c.creator) === undefined)
    //     .filter(c => muteList.pubkeys.find(x => x === c.creator) === undefined)
    //     .map(c => ({...c, reactions: reactions.filter(r => r.message === c.id)}))
    //     .sort((a, b) => a.created - b.created), [messages, eventDeletions, channelMessageHides, channelUserMutes, muteList, reactions]);
    const clean = useMemo(() => communityMessages.sort((a, b) => a.created - b.created), [communityMessages])

    return useMemo(() => clean
        .filter(c => c.root === channelId)
        .map(c => ({...c, children: clean.filter(x => x.root === c.id)})), [clean, channelId]);
}

export default useLiveCommunityMessages;

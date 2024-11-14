import {useMemo} from 'react';
import {useAtom} from 'jotai';
import {
    eventDeletionsAtom,
    publicMessagesAtom,
    channelMessageHidesAtom,
    channelUserMutesAtom,
    muteListAtom,
    keysAtom,
} from 'atoms';

const useLivePublicMessages = (channelId?: string) => {
    const [messages] = useAtom(publicMessagesAtom);
    const [eventDeletions] = useAtom(eventDeletionsAtom);
    const [channelMessageHides] = useAtom(channelMessageHidesAtom);
    const [_channelUserMutes] = useAtom(channelUserMutesAtom);
    const [muteList] = useAtom(muteListAtom);
    const [keys] = useAtom(keysAtom);

    // accidentally muted myself -_-
    const channelUserMutes = useMemo(() => _channelUserMutes.filter(x => x.pubkey !== keys?.pub), [_channelUserMutes, keys]);

    const clean = useMemo(() => messages
       // .filter(c => messages.map(x => console.log("in live public message hook " + x.creator)))
        // .filter(c => {
        //     // if (c.creator == "527d9973f50d110dac5c81b35a571589e79a45db95f7fed21f4453eb5c415625") {
        //     //     console.log('in live public message ' + c.id)
        //     // }
        //     c.creator !== "527d9973f50d110dac5c81b35a571589e79a45db95f7fed21f4453eb5c415625"
        // })
        //.map(c => ({...c, messages: messages.filter(r => r.creator === "527d9973f50d110dac5c81b35a571589e79a45db95f7fed21f4453eb5c415625")}))
        .filter(c => eventDeletions.find(x => x.eventId === c.id) === undefined)
        .filter(c => channelMessageHides.find(x => x.id === c.id) === undefined)
        .filter(c => channelUserMutes.find(x => x.pubkey === c.creator) === undefined)
        .filter(c => muteList.pubkeys.find(x => x === c.creator) === undefined)
        .sort((a, b) => a.created - b.created), [messages, eventDeletions, channelMessageHides, channelUserMutes, muteList, []]);
        //.sort((a, b) => a.created - b.created), [messages]);
        //console.log('in public live message ' + JSON.stringify(messages))

    return useMemo(() => clean
        .filter(c => c.root === channelId)
        .map(c => ({...c, children: clean.filter(x => x.root === c.id)})), [clean, channelId]);
    

}

export default useLivePublicMessages;

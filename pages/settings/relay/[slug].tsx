import { ArrowLeftIcon, MinusCircleIcon, PlusCircleIcon } from "@heroicons/react/24/outline";
import { relaysInUseAtom, relaysRecommendedAtom } from "atoms";
import { getInUseRelaysKV, getRecommendedRelaysKV, mutateInUseRelaysKV, mutateRecommendedRelaysKV } from "client";
import { DEFAULT_RELAYS } from "const";
import { useAtom } from "jotai";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { storeRelays } from "local-storage";
import { GetServerSideProps } from "next";
import { useEffect, useState } from "react";
import { PiPlanet } from "react-icons/pi";
import { RelayDict } from "types";



export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    //let recommendedRelays = await getRecommendedRelaysKV(slug)
    // if (!relays) {
    //     let res = await mutateRelaysKV(DEFAULT_RELAYS)
    //     //console.log('mutate relays kv', res)
    //     relays = await getRelaysKV()
    // }
    let myAddress = slug
    return { props: { myAddress } }
}


export default withZkLoginSessionRequired( ({ session, myAddress } : { session: any, myAddress: string }) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;

    const [defaultRelays, setDefaultRelays] = useState<any[]>([])
    const [recommendedRelays, setRecommendedRelays] = useState<any[]>([])
    const [inUseRelays, setInUseRelays] = useState<any[]>([])
    const [invalidRelays, setInvalidRelays] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [relaysInUse, setRelaysInUse] = useAtom(relaysInUseAtom)
    const [relaysRecommended, setRelaysRecommended] = useAtom(relaysRecommendedAtom)
    const [newRelay, setNewRelay] = useState('')

    useEffect(() => {
       // let ravenRelays = Object.keys(relays).filter((relay: any) => relays[relay].status === 'DEFAULT' || relays[relay].status === 'IN_USE')
       // console.log('ravenRelays', JSON.stringify(ravenRelays))
        
        // let relayDict = convertToRelayDict(relays)
        // storeRelays(relayDict)
        let defaultRelays = Object.keys(relaysInUse).filter((relay: any) => relaysInUse[relay].status === 'DEFAULT')
        setDefaultRelays(defaultRelays)
        let recommendedRelays: any[] = Object.keys(relaysRecommended).filter((relay: any) => relaysRecommended[relay].status === 'RECOMMEND')
        setRecommendedRelays(recommendedRelays)
        let inUseRelays: any[] = Object.keys(relaysInUse).filter((relay: any) => relaysInUse[relay].status === 'IN_USE')
        setInUseRelays(inUseRelays)
        // let invalidRelays: any[] = Object.keys(relays).filter((relay: any) => relays[relay].status === 'INVALID')
        // setInvalidRelays(invalidRelays)
        setLoading(false)
    }, [relaysInUse, relaysRecommended])

    const convertToRelayDict = (relays: any) => {
        let relayDict: RelayDict = {}
        for (const key of Object.keys(relays)) {
            //console.log(key, relays[key]);
            relayDict[key] = relays[key]
        }
        console.log('relayDict', JSON.stringify(relayDict))
        return relayDict
    }

    if (loading) {
        return <div>Loading...</div>
    }

    const handleRemoveInUseRelay = async (relay: string) => {
        let updatedInUseRelays = { ...relaysInUse };
        delete updatedInUseRelays[relay];
        setRelaysInUse(updatedInUseRelays);
        await mutateInUseRelaysKV(updatedInUseRelays, myAddress)
        let updatedRecommendedRelays = { ...relaysRecommended };
        updatedRecommendedRelays[relay] = {
            read: true,
            write: true,
            status: 'RECOMMEND',
            main: false
        };
        setRelaysRecommended(updatedRecommendedRelays);
        await mutateRecommendedRelaysKV(updatedRecommendedRelays, myAddress)
       // console.log('remove relay', JSON.stringify(updatedRelays))
       // console.log('add recommended relay', JSON.stringify(updatedRecommendedRelays))
    }

    const handleAddInUseRelay = async (relay: string) => {
        let updatedRecommendedRelays = { ...relaysRecommended };
        delete updatedRecommendedRelays[relay];
        setRelaysRecommended(updatedRecommendedRelays);
        await mutateRecommendedRelaysKV(updatedRecommendedRelays, myAddress)
        let updatedInUsedRelays = { ...relaysInUse };
        updatedInUsedRelays[relay] = {
            read: true,
            write: true,
            status: 'IN_USE',
            main: false
        };
        setRelaysInUse(updatedInUsedRelays);
        await mutateInUseRelaysKV(updatedInUsedRelays, myAddress)
    }

    const handleRemoveRecommendedRelay = async (relay: string) => {
        let updatedRecommendedRelays = { ...relaysRecommended };
        delete updatedRecommendedRelays[relay];
        setRelaysRecommended(updatedRecommendedRelays);
        await mutateRecommendedRelaysKV(updatedRecommendedRelays, myAddress)
    }

    const handleChange = (e: any) => {
        setNewRelay(e.target.value)
    }

    const handleConnect = async () => {
        // Check if the URL is a valid WebSocket URL
        if (!newRelay.startsWith('ws://') && !newRelay.startsWith('wss://')) {
            alert('Invalid relay URL. Must start with ws:// or wss://');
            return;
        }

        // Check if relay is already in use
        if (relaysInUse[newRelay]) {
            alert('This relay is already in use');
            return;
        }

        // Check if relay is already in recommended list
        if (relaysRecommended[newRelay]) {
            alert('This relay is already in recommended list');
            return;
        }

        // Try connecting to the WebSocket
        try {
            const ws = new WebSocket(newRelay);
            
            // Set timeout in case connection hangs
            const timeout = setTimeout(() => {
                ws.close();
                alert('Connection timeout. Could not connect to relay.');
            }, 5000);

            ws.onerror = () => {
                clearTimeout(timeout);
                alert('Could not connect to relay. Please check the URL and try again.');
                ws.close();
            };

            ws.onopen = async () => {
                let updatedRecommendedRelays = { ...relaysRecommended };
                updatedRecommendedRelays[newRelay] = {
                    read: true,
                    write: true,
                    status: 'IN_USE',
                    main: false
                };
                setRelaysRecommended(updatedRecommendedRelays);
                await mutateRecommendedRelaysKV(updatedRecommendedRelays, myAddress)
                clearTimeout(timeout);
                ws.close();
            };
        } catch (err) {
            alert('Invalid relay URL');
            return;
        }
    }

    return(
        <div className="w-screen px-4">
            <div className='flex justify-between items-center mt-2'>
                <div onClick={() => window.location.href = '/profile'} className='text-sky w-5 h-5'><ArrowLeftIcon/></div>
                <div className='text-center text-sky text-lg font-bold font-default leading-snug'>Network</div>
                <div></div>
            </div>
                <div className="text-violet-950 text-base font-bold font-default mt-2">Relays</div>
                <div className="text-zinc-500 text-sm font-normal font-default">You haven’t set up any relays yet. We’ve connected you to some default ones. To personalize your experience, select your preferred relays from the list below.</div>
                {defaultRelays.length > 0 && defaultRelays.map((relay: any) => (
                    <div key={relay} className="border-b border-violet-200 pb-2 mt-2">
                        <div className="flex justify-between items-center">
                            <div className="text-violet-950 text-sm font-default flex items-center gap-2">
                                <PiPlanet className="w-6 h-6"/>
                                <div className="text-violet-950 text-base font-default">{relay}</div>
                            </div>
                            <div className="text-violet-950 text-base font-default">
                            
                            </div>

                        </div>
                    </div>
                ))}
                {inUseRelays.length > 0 && inUseRelays.map((relay: any) => (
                    <div key={relay} className="border-b border-violet-200 pb-2 mt-2">
                        <div className="flex justify-between items-center">
                            <div className="text-violet-950 text-sm font-default flex items-center gap-2">
                                <PiPlanet className="w-6 h-6"/>
                                <div className="text-violet-950 text-base font-default">{relay}</div>
                            </div>
                            <div onClick={() => handleRemoveInUseRelay(relay)} className="w-9 h-9 bg-sky rounded-full flex items-center justify-center">
                                <MinusCircleIcon className="w-6 h-6 text-white"/>
                            </div> 

                        </div>
                    </div>
                ))}
                <div className="text-violet-950 text-base font-bold font-default mt-2">Recommended Relays</div>
                {recommendedRelays.length > 0 && recommendedRelays.map((relay: any) => (
                    <div key={relay} className="border-b border-violet-200 pb-2">
                        
                        <div className="flex justify-between items-center">
                            <div className="text-violet-950 text-sm font-default flex items-center gap-2">
                                <PiPlanet className="w-6 h-6"/>
                                {relay}
                            </div>
                            <div className="flex items-center gap-2">
                                 <div  onClick={() => handleAddInUseRelay(relay)} className="w-9 h-9 bg-sky rounded-full flex items-center justify-center">
                                    <PlusCircleIcon className="w-6 h-6 text-white"/>
                                </div> 
                                <div onClick={() => handleRemoveRecommendedRelay(relay)} className="w-9 h-9 bg-sky rounded-full flex items-center justify-center">
                                    <MinusCircleIcon className="w-6 h-6 text-white"/>
                                </div> 
                            </div>

                        </div>
                    </div>
                ))}
                <div className="mt-4">
                    <div className="text-violet-950 text-base font-bold font-default">Activate Relay Connection</div>
                    <div className="mt-2 px-10">
                        <input value={newRelay} onChange={handleChange} type="text" placeholder="Add a relay" className="w-full px-3.5 py-2.5 bg-zinc-500/30 rounded-lg shadow border p-2 text-violet-950 text-sm font-default" />
                    </div>
                    <div onClick={handleConnect} className="mt-2 px-10">
                        <button className="bg-sky w-full text-white font-bold text-base font-default rounded-lg p-2">
                            Connect
                        </button>
                    </div>
                </div>

            </div>)
})
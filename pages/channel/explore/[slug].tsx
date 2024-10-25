import axios from "axios";
import { getNostrKV } from "client/nostr";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { ArrowLeftIcon, MagnifyingGlassIcon, PlusCircleIcon, BookmarkIcon } from '@heroicons/react/24/outline';
import Carousel from 'react-multi-carousel';
import "react-multi-carousel/lib/styles.css";
import ChannelCarouselGrid from 'components/channel-carousel-grid';
import ExploreNewChannels from 'components/explore-channels';
import BottomNav from 'components/nav/BottomNav';


export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    // let redirectTo = ''
    // if ( context.query.redirectTo ) {
    //   redirectTo = context.query.redirectTo as string
    //   console.log('in redirect redirectTo ' + redirectTo)
    // }
    let multisigAddress = slug
    let nostr = await getNostrKV(slug)
    return { props: { multisigAddress, nostr: nostr.nostr } };
}

const responsive = {
    mobile: {
        breakpoint: { max: 464, min: 0 },
        items: 1,
        partialVisibilityGutter: 100
    },
    desktop: {
        breakpoint: { max: 3000, min: 1024 },
        items: 3
    },
}


export default withZkLoginSessionRequired( ({session, multisigAddress, nostr} : {session: any, multisigAddress: string, nostr: any}) => {
    const router = useRouter()
   // const [keys] = useAtom(keysAtom)
    const [items, setItems] = useState([])
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getData = async () => {
          //console.log('in my transaction ' + currentPage)
          axios
              .post('/api/channel/explore', { pubkey: nostr.pub,  currentPage: 1, pageSize: 5 })
              .then((res) =>{
                // if (res.data.length === 0) {
                //   setHasMore(false);
                // }  else {
                //     setChannels(res.data.channels);
                // }
                setItems(res.data.channels)
              })
              .catch((err) => console.log(err))
              .finally ( () => {
                setLoading(false)
              })
               
        }
        getData();
    }, [nostr.pub]);
    
    return (
        <>
            <div className="bg-purpple w-screen h-auto">
                <div className="flex justify-between items-center px-2 py-2">
                    <div className="text-white text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                    <div className="text-white text-lg font-bold font-default leading-snug">Explore Channels</div>
                    <div className="flex gap-x-2">
                        <MagnifyingGlassIcon className="w-6 h-6 text-white"/>
                        <PlusCircleIcon onClick={() => router.push('/channel/create')} className="w-6 h-6 text-white"/>  
                    </div>
                </div>
                <div className="px-2 w-screen">
                    <button onClick={() => router.push('/channel/mychannels')} className="bg-sky py-2 w-full rounded-xl my-4 text-white text-base font-bold font-default">My Channels</button>
                </div>
            </div>
            <div className='pb-8 relative px-2 w-screen mt-2'>
                <Carousel responsive={responsive} renderDotsOutside={true} 
                    showDots={true} swipeable
                    itemClass="">
                    {items && items.length > 0 && items.map((i: any) => (
                        <ChannelCarouselGrid channel={i} nostr={nostr} multisigAddress={multisigAddress}/>
                    ))}
                </Carousel>
            </div>
            <div className='text-purpple text-sm font-bold font-default px-2'>All Channels</div>
            <div className='pb-20'>
                <ExploreNewChannels/>
            </div>
            <BottomNav index={1} user={null}/>
        </>
    )
})
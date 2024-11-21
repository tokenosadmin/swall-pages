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
import ExploreChannelsList from 'components/explore-channels-list';
import BottomNav from 'components/nav/BottomNav';
import { CHANNEL_CREATE_ROUTE, CHANNEL_EXPLORE_API_ROUTE, CHANNEL_MYCHANNELS_ROUTE } from "const";
import { CHANNEL_OVERVIEW_ROUTE } from "const";
import { LuPlus } from "react-icons/lu";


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
    return { props: { multisigAddress, nostr: nostr } };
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
              .post(CHANNEL_EXPLORE_API_ROUTE, { multisigAddress: multisigAddress,  currentPage: 1, pageSize: 5 })
              .then((res) =>{
                // if (res.data.length === 0) {
                //   setHasMore(false);
                // }  else {
                //     setChannels(res.data.channels);
                // }
                setItems(res.data)
              })
              .catch((err) => console.log(err))
              .finally ( () => {
                setLoading(false)
              })
               
        }
        getData();
    }, [multisigAddress]);
    
    return (
        <>
            <div className="bg-white w-screen h-auto">
                <div className="grid grid-cols-3 p-2">
                    <div onClick={() => router.push(`${CHANNEL_OVERVIEW_ROUTE}`)} className="text-sky text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                    <div className="flex justify-center">
                        <div className="text-sky text-lg font-bold font-default leading-snug">Explore Channels</div>
                    </div>
                    <div className="flex justify-end gap-x-2">
                        <MagnifyingGlassIcon className="w-6 h-6 text-sky"/>
                        <LuPlus  onClick={() => window.location.replace(`${CHANNEL_CREATE_ROUTE}`)} className="w-6 h-6 text-sky"/>  
                    </div>
                </div>
                <div className="px-2 w-screen">
                    <button onClick={() => router.push(CHANNEL_MYCHANNELS_ROUTE)} className="bg-sky py-2 w-full rounded-xl my-4 text-white text-base font-bold font-default">My Channels</button>
                </div>
            </div>
            <div className='pb-8 relative px-2 w-screen mt-2'>
                <Carousel responsive={responsive} renderDotsOutside={true} 
                    showDots={true} swipeable
                    itemClass="">
                    {items && items.length > 0 && items.map((i: any) => (
                        <ChannelCarouselGrid key={i.id} channel={i} multisigAddress={multisigAddress}/>
                    ))}
                </Carousel>
            </div>
            <div className='text-purpple text-sm font-bold font-default px-2'>All Channels</div>
            <div className='pb-20'>
                <ExploreChannelsList multisigAddress={multisigAddress}/>
            </div>
            <BottomNav index={1} user={null}/>
        </>
    )
})
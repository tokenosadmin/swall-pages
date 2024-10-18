import Link from "next/link";
import Carousel from 'react-multi-carousel';
import "react-multi-carousel/lib/styles.css";

const responsive = {
    mobile: {
        breakpoint: { max: 464, min: 0 },
        items: 1,
        partialVisibilityGutter: 100
    },
    desktop: {
        breakpoint: { max: 3000, min: 1024 },
        items: 1,
        // partialVisibilityGutter: 100
    }
}

export default function Banner() {
    return (
        <div className="w-screen">
            <Carousel responsive={responsive} renderDotsOutside={true} swipeable itemClass="carousel-item-40-px">
                <div className="h-screen">
                    <div className="w-screen h-3/5 bg-yellow flex items-center justify-center">
                        <img src='/images/uga.png' className="mx-10 mt-10 w-full h-full rounded-3xl"/>
                    </div>
                    <div className="w-screen h-2/5 bg-purpple relative">
                        <div className="text-yellow text-2xl font-bold font-defualt text-center pt-10">
                        User Generated Asset
                        </div>
                        <div className="w-[270px] text-center text-[#e5e900] text-base font-normal font-default mx-auto leading-tight">
                        Turning your meme channels into
                        </div>
                        <div className="w-[270px] text-center text-[#e5e900] text-base font-normal font-default mx-auto leading-tight">
                        valuable digital assets and mixing
                        </div>
                        <div className="w-[270px] text-center text-[#e5e900] text-base font-normal font-['Roboto'] mx-auto leading-tight">
                        fun with financial rewards.
                        </div>
                        <div className="fixed bottom-14">
                            <div className="flex flex-1 w-screen justify-around items-center">
                                <Link href='/authzk/login' className="bg-white rounded-full p-2 text-center text-[#351c75] text-base font-normal font-default">Skip</Link>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 rounded-full bg-white"></div>
                                    <div className="w-2 h-2 rounded-full bg-white"></div>
                                    <div className="w-2 h-2 rounded-full bg-white"></div>
                                </div>
                                <div></div>
                            </div> 
                        </div>  
                    </div>
                </div>
                <div className="h-screen">
                    <div className="w-screen h-3/5 bg-yellow flex items-center justify-center">
                        <img src='/images/value.png' className="mx-10 mt-10 w-full h-full rounded-3xl"/>
                    </div>
                    <div className="w-screen h-2/5 bg-purpple relative">
                        <div className="text-yellow text-2xl font-bold font-defualt text-center pt-10">
                        Value Distribution
                        </div>
                        <div className="w-[270px] text-center text-[#e5e900] text-base font-normal font-default mx-auto leading-tight">
                        Earn real money for creating and
                        </div>
                        <div className="w-[270px] text-center text-[#e5e900] text-base font-normal font-default mx-auto leading-tight">
                        sharing popular meme channels, 
                        </div>
                        <div className="w-[270px] text-center text-[#e5e900] text-base font-normal font-['Roboto'] mx-auto leading-tight">
                        and share rewards with your 
                        </div>
                        <div className="w-[270px] text-center text-[#e5e900] text-base font-normal font-['Roboto'] mx-auto">
                        supportive community. 
                        </div>
                        <div className="fixed bottom-14">
                            <div className="flex flex-1 w-screen justify-around items-center">
                                <Link href='/authzk/login' className="bg-white rounded-full p-2 text-center text-[#351c75] text-base font-normal font-default">Skip</Link>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-white"></div>
                                    <div className="w-4 h-4 rounded-full bg-white"></div>
                                    <div className="w-2 h-2 rounded-full bg-white"></div>
                                </div>
                                <div></div>
                            </div> 
                        </div>  
                    </div>
                </div>
                <div className="h-screen">
                    <div className="w-screen h-3/5 bg-yellow flex items-center justify-center">
                        <img src='/images/invite.png' className="mx-10 mt-10 w-full h-full rounded-3xl"/>
                    </div>
                    <div className="w-screen h-2/5 bg-purpple relative">
                        <div className="text-yellow text-2xl font-bold font-defualt text-center pt-10">
                        Peer-to-Peer Promotion
                        </div>
                        <div className="w-[270px] text-center text-[#e5e900] text-base font-normal font-default mx-auto leading-tight">
                        Multi-level rewards that benefit 
                        </div>
                        <div className="w-[270px] text-center text-[#e5e900] text-base font-normal font-default mx-auto leading-tight">
                        every participant across your own
                        </div>
                        <div className="w-[270px] text-center text-[#e5e900] text-base font-normal font-['Roboto'] mx-auto leading-tight">
                        and partner communities.
                        </div>
                        <div className="fixed bottom-14">
                            <div className="flex flex-1 w-screen justify-around items-center">
                                <Link href='/authzk/login' className="bg-white rounded-full p-2 text-center text-[#351c75] text-base font-normal font-default">Skip</Link>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-white"></div>
                                    <div className="w-2 h-2 rounded-full bg-white"></div>
                                    <div className="w-4 h-4 rounded-full bg-white"></div>
                                </div>
                                <div></div>
                            </div> 
                        </div> 
                    </div>
                </div>
            </Carousel>
        </div>
    )
}
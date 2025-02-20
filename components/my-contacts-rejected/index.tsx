
import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useRouter } from "next/router";
import { RiContactsFill } from "react-icons/ri";
import { RiGroupLine } from "react-icons/ri";
import MyContactGrid from "components/my-contact-grid";
import { CONTACT_EXPLORE_ROUTE, CONTACT_MY_ROUTE, CONTACT_MYCONTACTS_API_ROUTE, FOLLOW_STATUS } from "const";
import Loading from "components/loading";
import IconButton from "../ui/icon-button";
import MyContactGridRejected from "../my-contact-grid-rejected";

const MyContactsRejected = ( { myAddress, myProfile, user }: { myAddress: string, myProfile: any, user: any } ) => {
  const [contacts, setContacts] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const router = useRouter()

  const fetchMoreData = () => {
    axios
      .post(`${CONTACT_MYCONTACTS_API_ROUTE}`, { multisigAddress: myAddress,  currentPage: page, pageSize: 20, status: FOLLOW_STATUS.REJECTED })
      .then((res) => {
        //setItems(res.data)
        if (res.data.length === 0) {
          setHasMore(false);
        }  else {
            setContacts((prevItems) => [...prevItems, ...res.data]);
        }
      })
      .catch((err) => console.log(err));
      setLoading(false)
    setPage((prevPage) => prevPage + 1);
  };



  useEffect(() => {
    const getData = async () => {
      axios
          .post(`${CONTACT_MYCONTACTS_API_ROUTE}`, { multisigAddress: myAddress,  currentPage: 1, pageSize: 20, status: 'REJECTED' })
          .then((res) => {
            //console.log('in my contacts ' + JSON.stringify(res.data))
            if (res.data.length === 0) {
              setHasMore(false);
            }  else {
                setContacts(res.data);
            }
            setLoading(false)
          })
          .catch((err) => console.log(err));
    }
    getData();
  }, [myAddress]);

  if (loading) {
    return <Loading text="Loading contacts..." />
  }


  return (
    <InfiniteScroll
        dataLength={contacts.length}
        next={fetchMoreData}
        hasMore={hasMore}
        loader={loading && <Loading text="Loading"/>}
        endMessage={
            <p style={{ textAlign: 'center' }}>
            {/* <b>no more data</b> */}
            </p>}
    >
        <div
            role="list"
            className="divide-y divide-gray-100 mt-2 overflow-hidden bg-white shadow-sm rounded-xl"
        >
            {contacts.length > 0 ? contacts.map(c => (
                <MyContactGridRejected key={c.id} rejectedContact={c} myAddress={myAddress} myProfile={myProfile} user={user}/>
            )) 
            :
            <div className="w-screen grid grid-rows-3 justify-center items-center">
                <div className="row-span-1">
                </div>
                <div className="row-span-2">
                    <div className="text-center text-zinc-500 text-base font-bold font-default">
                        Let’s Get Connected!
                    </div>
                    <div className="text-center text-violet-950 text-base font-normal font-default w-full break-words mt-2 px-4">
                    It looks like you haven’t connected with anyone yet! Start exploring the community by discovering and adding contacts. Tap on 
                    <a className="font-bold text-sky hover:cursor-pointer" onClick={() => window.location.replace(`${CONTACT_EXPLORE_ROUTE}/${myAddress}`)}> Explore Contacts</a> to find and connect with people. The more you connect, the richer your experience will be!
                    </div>
                    <div onClick={() => window.location.replace(`${CONTACT_EXPLORE_ROUTE}/${myAddress}`)}>
                        <div className="flex justify-center items-center mt-2">
                            {/* <div className=" bg-sky rounded-full p-2">
                                <RiGroupLine className="w-6 h-6 text-white"/>
                            </div> */}
                            <IconButton onClick={() => window.location.replace(`${CONTACT_EXPLORE_ROUTE}/${myAddress}`)}>
                              <RiGroupLine className="w-6 h-6 text-white"/>
                            </IconButton>
                        </div>
                        <div  className="text-sky text-base font-normal font-default text-center">
                            Explore Contacts
                        </div>
                    </div>
                </div>
                <div className="row-span-1">
                </div>
                
            </div>
            }
      </div>
    </InfiniteScroll>
  );
};

export default MyContactsRejected;


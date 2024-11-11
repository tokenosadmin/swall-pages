
import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useAtom } from "jotai";
import { keysAtom } from "atoms";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/router";
import ChannelListGrid from "components/channel-list-grid";
import MyContactGrid from "components/my-contact-grid";
import { CONTACT_MYCONTACTS_API_ROUTE } from "const";

const MyContacts = ( { multisigAddress, existingProfile }: { multisigAddress: string, existingProfile: any } ) => {
  const [contacts, setContacts] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const router = useRouter()

  const fetchMoreData = () => {
    axios
      .post(`${CONTACT_MYCONTACTS_API_ROUTE}`, { multisigAddress: multisigAddress,  currentPage: page, pageSize: 20 })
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
          .post(`${CONTACT_MYCONTACTS_API_ROUTE}`, { multisigAddress: multisigAddress,  currentPage: 1, pageSize: 20 })
          .then((res) => {
            console.log('in my contacts ' + JSON.stringify(res.data))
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
  }, [multisigAddress]);

  if (loading) {
    return <div>Loading</div>
  }


  return (
    <InfiniteScroll
        dataLength={contacts.length}
        next={fetchMoreData}
        hasMore={hasMore}
        loader={loading && <div>Loading</div>}
        endMessage={
            <p style={{ textAlign: 'center' }}>
            <b>no more data</b>
            </p>}
    >
        <div
            role="list"
            className="divide-y divide-gray-100 mt-2 overflow-hidden bg-white shadow-sm rounded-xl"
        >
            {contacts.length > 0 ? contacts.map(c => (
                <MyContactGrid key={c.id} followingContact={c} multisigAddress={multisigAddress} existingProfile={existingProfile}/>
            )) :<div className="text-center text-purpple mt-2">No contacts yet....</div>}
      </div>
    </InfiniteScroll>
  );
};

export default MyContacts;


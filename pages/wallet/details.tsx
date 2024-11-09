import * as React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import * as ToggleGroup from '@radix-ui/react-toggle-group';

const data = [
    {
      name: '1 Aug',
      balance: '1000',
    //   pv: 2400,
    //   amt: 2400,
    },
    {
      name: '2 Aug',
      balance: 3000,
    //   pv: 1398,
    //   amt: 2210,
    },
    {
      name: '3 Aug',
      balance: 2000,
    //   pv: 9800,
    //   amt: 2290,
    },
    {
      name: '4 Aug',
      balance: 2780,
      pv: 3908,
      amt: 2000,
    },
    {
      name: '5 Aug',
      balance: 1890,
      pv: 4800,
      amt: 2181,
    },
    {
      name: '6 Aug',
      balance: 2390,
      pv: 3800,
      amt: 2500,
    },
    {
      name: '7 Aug',
      balance: 3490,
      pv: 4300,
      amt: 2100,
    },
];

const data_1day = [
    {id: 1, out: true, in: false, type: 'withdraw', timestamp: '09:09:09 AM', amount: '-$8000', status: 'Completed'},
    {id: 1, out: false, in: true, type:'Deposit', timestamp: '09:09:09 AM', amount: '-$8000', status: 'Completed'},
    {id: 1, out: true, in: false, type:'Deposit', timestamp: '09:09:09 AM', amount: '-$8000', status: 'Completed'},
    {id: 1, out: false, in: true, type:'Deposit', timestamp: '09:09:09 AM', amount: '-$8000', status: 'Completed'},
    {id: 1, out: true, in: false, type:'Deposit', timestamp: '09:09:09 AM', amount: '-$8000', status: 'Completed'},
    {id: 1, out: false, in: true, type:'Deposit', timestamp: '09:09:09 AM', amount: '-$8000', status: 'Completed'}
]

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            // <div className="custom-tooltip">
                <p className="text-yellow border-2 border-yellow px-2 py-1 rounded-2xl">{`${label} : ${payload[0].value}`}</p>
               // <p className="intro">{getIntroOfPage(label)}</p>
               // <p className="desc">Anything you want can be displayed here.</p>
            //</div>
        );
    }
  
    return null;
}
const toggleGroupItemClasses = 'data-[state=on]:text-yellow data-[state=on]:bg-purpple data-[state=on]:rounded-l-full data-[state=on]:rounded-r-full flex h-5 w-11 items-center justify-center text-sm leading-4 focus:z-10 focus:outline-none font-normal font-default font-semibold';

export default function WalletDetails() {
    const [value, setValue] = React.useState('')

    return (
    <>
        <div className="w-screen h-auto relative bg-purpple">
            <div className="text-center text-white text-lg font-bold font-default leading-snug pt-2 w-full relative">
                Wallet
                <div className="text-white absolute bottom-0 left-2">back</div>
            </div>
            <div className="text-white text-lg font-bold font-default leading-snug mt-2 px-2">Balance Overview</div>
            <LineChart
                width={380}
                height={250}
                data={data}
                margin={{
                    top: 20,
                    right: 10,
                    left: 0,
                    bottom: 0,
                }}
                >
                {/* <CartesianGrid strokeDasharray="3 3" /> */}
                <XAxis dataKey="name" stroke="#e5e900"/>
                <YAxis stroke="#e5e900"/>
                <Tooltip content={<CustomTooltip />}/>
                <Legend />
                {/* <Line type="monotone" dataKey="pv" stroke="#8884d8" activeDot={{ r: 8 }} /> */}
                <Line type="monotone" dataKey="balance" stroke="#e5e900" />
            </LineChart>
        </div>
        <div className='text-purpple text-sm font-semibold font-default mt-2 px-2'>Wallet Activity</div>
        <div className='flex justify-end pr-4'>
            <ToggleGroup.Root
                className="inline-flex bg-yellow rounded"
                type="single"
                defaultValue="1D"
                aria-label="Text alignment"
            >
                <ToggleGroup.Item onClick={() => setValue('1D')} className={toggleGroupItemClasses} value="1D" aria-label="Left aligned">
                1D
                </ToggleGroup.Item>
                <ToggleGroup.Item onClick={() => setValue('7D')} className={toggleGroupItemClasses} value="7D" aria-label="Center aligned">
                7D
                </ToggleGroup.Item>
                <ToggleGroup.Item onClick={() => setValue('30D')} className={toggleGroupItemClasses} value="30D" aria-label="Right aligned">
                30D
                </ToggleGroup.Item>
                <ToggleGroup.Item onClick={() => setValue('1Y')} className={toggleGroupItemClasses} value="1Y" aria-label="Right aligned">
                1Y
                </ToggleGroup.Item>
                <ToggleGroup.Item onClick={() => setValue('ALL')} className={toggleGroupItemClasses} value="ALL" aria-label="Right aligned">
                ALL
                </ToggleGroup.Item>
            </ToggleGroup.Root>
        </div>
        {value === '1D' && (
            <div className='px-2 mt-7'>
                {data_1day && data_1day.map(d => (
                    <div className='flex items-center bg-gray-100 justify-between my-2 py-2 border-b-2 border-sky'>
                        <div className={d.in? 'bg-sky w-9 h-9 rounded-full': 'bg-purpple w-9 h-9 rounded-full'}></div>
                        <div className=''>{d.type}</div>
                        <div className=''>{d.timestamp}</div>
                        <div className=''>{d.amount}</div>
                        <div className=''>{d.status}</div>
                    </div>
                ))}
            </div>
        )}
        {value === '7D' && (
            <div>7D</div>
        )}
        {value === '30D' && (
            <div>30D</div>
        )}
    </>
    )
}
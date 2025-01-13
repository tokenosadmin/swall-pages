

export default function IconButton({ children }: { children: React.ReactNode }) {
    return (
        <div className="h-10 w-10 rounded-full bg-zinc-500 flex justify-center items-center hover:cursor-pointer">
            {children}
        </div>
    )
}
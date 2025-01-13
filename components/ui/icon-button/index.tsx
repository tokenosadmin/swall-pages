

export default function IconButton({ children, onClick }: { children: React.ReactNode, onClick: () => void }) {
    return (
        <div onClick={onClick} className="h-10 w-10 rounded-full bg-sky flex justify-center items-center hover:cursor-pointer hover:bg-sky/80">
            {children}
        </div>
    )
}
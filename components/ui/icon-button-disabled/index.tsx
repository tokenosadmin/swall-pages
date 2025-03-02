

export default function IconButtonDisabled({ children }: { children: React.ReactNode }) {
    return (
        <div className="h-10 w-10 rounded-full bg-sky/50 flex justify-center items-center">
            {children}
        </div>
    )
}
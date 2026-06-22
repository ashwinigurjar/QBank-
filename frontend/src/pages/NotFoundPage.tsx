import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-8xl font-heading font-bold text-[#4361EE] mb-4">404</p>
        <h1 className="text-2xl font-heading font-semibold text-[#111827] mb-2">
          Page Not Found
        </h1>
        <p className="text-[#6B7280] mb-8">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link to="/">
          <Button>Return Home</Button>
        </Link>
      </div>
    </div>
  )
}

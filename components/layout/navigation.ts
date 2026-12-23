import { FacebookIcon, InstagramIcon, LinkedInIcon, XIcon } from "./social-icons"

export const navigation = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
]

export const footerPages = [
  { label: "All catering packages", href: "/packages" },
  { label: "About Caterly", href: "/about" },
  { label: "Contact us", href: "/contact" },
  { label: "Become a catering partner", href: "/contact?topic=partner" },
]

// Contact details and social links are demo placeholders.
export const contact = {
  email: "hello@caterly.example",
  phone: "+880 1797 537300",
  address: "House 12, Road 7, Dhanmondi, Dhaka 1205",
  hours: "Sat to Thu, 9am to 9pm",
  socials: [
    { label: "Facebook", href: "https://www.facebook.com/", icon: FacebookIcon },
    { label: "Instagram", href: "https://www.instagram.com/", icon: InstagramIcon },
    { label: "X", href: "https://x.com/", icon: XIcon },
    { label: "LinkedIn", href: "https://www.linkedin.com/", icon: LinkedInIcon },
  ],
}

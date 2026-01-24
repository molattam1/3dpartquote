import Link from "next/link";

export const Footer: React.FC = () => {
  // Navigation sections for the footer
  const footerSections = [
    {
      title: "Services",
      links: [
        { href: "/quote", label: "Instant Quoting (5.2)" },
        { href: "/repair", label: "Advanced STL Repair (2.2)" },
        { href: "/prototyping", label: "Prototype Optimization (7.1)" },
        { href: "/finishing", label: "Post-Processing (4.0)" },
      ],
    },
    {
      title: "Our Edge",
      links: [
        { href: "/guarantee", label: "Free Reprint Guarantee (6.2)" },
        { href: "/students", label: "Student Discounts (1.1)" },
        { href: "/university", label: "University Partnerships (8.1)" },
        { href: "/security", label: "File Security (6.4)" },
      ],
    },
    // Add more sections as your site grows
  ];

  return (
    <footer className="bg-gray-800 text-white mt-16 border-t border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Main Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {/* Brand/Contact Info */}
          <div className="col-span-2 md:col-span-1">
            <h4 className="text-xl font-bold mb-4">3DPrintPro.EG</h4>
            <p className="text-sm text-gray-400">
              The fastest 3D Printing Service in Egypt. <br /> Transparent
              Pricing. Guaranteed Quality.
            </p>
            <p className="mt-4 text-sm">
              <span className="font-semibold block">Support:</span>{" "}
              support@3dprintpro.eg
            </p>
          </div>

          {/* Navigation Columns */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h5 className="font-semibold text-gray-200 mb-4">
                {section.title}
              </h5>
              <ul className="space-y-3 text-sm">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-gray-400 hover:text-blue-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Payment Methods (10.1) */}
          <div className="col-span-2 md:col-span-1">
            <h5 className="font-semibold text-gray-200 mb-4">
              Payment Methods
            </h5>
            <div className="space-y-2 text-sm text-gray-400">
              <p>✅ Vodafone Cash</p>
              <p>✅ InstaPay</p>
              <p>✅ Bank Transfer</p>
              <p>✅ Cash on Pickup</p>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Socials */}
        <div className="mt-12 pt-8 border-t border-gray-700 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
          <p>
            &copy; {new Date().getFullYear()} 3DPrintPro.EG. All rights
            reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link href="/privacy" className="hover:text-blue-400">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-blue-400">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

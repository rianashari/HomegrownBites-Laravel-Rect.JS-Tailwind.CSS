const About = () => {
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* Hero Section */}
            <div className="text-center">
                <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl">
                    Our Story
                </h1>
                <p className="mt-4 text-xl text-gray-500">
                    Bringing fresh, local produce directly from farms to your
                    table
                </p>
            </div>

            {/* Mission Statement */}
            <div className="mt-16 bg-green-50 rounded-lg px-6 py-12">
                <div className="max-w-3xl mx-auto text-center">
                    <h2 className="text-3xl font-bold text-gray-900">
                        Our Mission
                    </h2>
                    <p className="mt-4 text-lg text-gray-600">
                        To connect local farmers with conscious consumers,
                        promoting sustainable agriculture and healthy eating
                        while supporting our local community.
                    </p>
                </div>
            </div>

            {/* Values Section */}
            <div className="mt-16">
                <h2 className="text-3xl font-bold text-gray-900 text-center">
                    Our Values
                </h2>
                <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                            <svg
                                className="w-6 h-6 text-green-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M5 13l4 4L19 7"
                                />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900">
                            Quality First
                        </h3>
                        <p className="mt-2 text-gray-600">
                            We carefully select the finest produce from trusted
                            local farmers, ensuring you receive only the best
                            quality ingredients.
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                            <svg
                                className="w-6 h-6 text-green-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                                />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900">
                            Sustainability
                        </h3>
                        <p className="mt-2 text-gray-600">
                            We promote environmentally friendly farming
                            practices and use eco-friendly packaging to minimize
                            our environmental impact.
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                            <svg
                                className="w-6 h-6 text-green-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                                />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900">
                            Community Support
                        </h3>
                        <p className="mt-2 text-gray-600">
                            By choosing us, you're directly supporting local
                            farmers and contributing to the growth of our
                            community.
                        </p>
                    </div>
                </div>
            </div>

            {/* Contact CTA */}
            <div className="mt-16 bg-green-50 rounded-lg px-6 py-12 text-center">
                <h2 className="text-3xl font-bold text-gray-900">
                    Want to Learn More?
                </h2>
                <p className="mt-4 text-lg text-gray-600">
                    We'd love to hear from you and answer any questions you
                    might have.
                </p>
                <a
                    href="/contact"
                    className="mt-8 inline-block bg-green-600 text-white px-8 py-3 rounded-md font-medium hover:bg-green-700"
                >
                    Contact Us
                </a>
            </div>
        </div>
    );
};

export default About;

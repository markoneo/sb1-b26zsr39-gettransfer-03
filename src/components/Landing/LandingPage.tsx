import React, { useState } from 'react';
import { MapPin, Calendar, Clock, Users, Car as CarIcon, Plane, FileText, ArrowRight, Phone, Mail, User } from 'lucide-react';

const carTypeOptions = [
  { value: 'standard', label: 'Standard – 3 people, 4 luggage', price: 'from €45' },
  { value: 'executive', label: 'Executive – 3 people, 3 luggage', price: 'from €65' },
  { value: 'van', label: 'Van – 7 people, 8 luggage', price: 'from €85' },
  { value: 'premium', label: 'Premium – 2 people, 2 luggage', price: 'from €95' }
];

interface LandingPageProps {
  onGetOffers: (formData: any) => void;
  onDriverLogin: () => void;
  onClientLogin: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetOffers, onDriverLogin, onClientLogin }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    pickupAddress: '',
    dropoffAddress: '',
    pickupDate: '',
    pickupTime: '',
    passengerCount: '2',
    vehicleType: '',
    flightNumber: '',
    childSeat: false,
    boosterSeat: false,
    specialNotes: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.pickupAddress && formData.dropoffAddress) {
      setStep(2);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGetOffers(formData);
  };

  const isStep1Valid = formData.pickupAddress && formData.dropoffAddress;
  const isFormValid = formData.fullName && formData.phoneNumber && formData.email && formData.pickupAddress && formData.dropoffAddress && formData.pickupDate && formData.pickupTime && formData.vehicleType;

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="bg-zinc-900 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="text-white text-lg sm:text-xl font-light tracking-wider">
              GetTransferOffer
            </div>

            <nav className="hidden md:flex items-center space-x-8">
              <button className="text-white text-sm tracking-wide hover:text-gray-300 transition-colors">
                HOME
              </button>
              <button className="text-white text-sm tracking-wide hover:text-gray-300 transition-colors">
                ABOUT
              </button>
              <button className="text-white text-sm tracking-wide hover:text-gray-300 transition-colors">
                SERVICES
              </button>
              <button
                onClick={onClientLogin}
                className="text-white text-sm tracking-wide hover:text-gray-300 transition-colors"
              >
                CLIENT LOGIN
              </button>
              <button
                onClick={onDriverLogin}
                className="text-white text-sm tracking-wide hover:text-gray-300 transition-colors"
              >
                DRIVER LOGIN
              </button>
            </nav>

            {/* Mobile Menu */}
            <div className="md:hidden flex items-center space-x-4">
              <button
                onClick={onClientLogin}
                className="text-white text-xs tracking-wide hover:text-gray-300 transition-colors"
              >
                CLIENT
              </button>
              <button
                onClick={onDriverLogin}
                className="text-white text-xs tracking-wide hover:text-gray-300 transition-colors"
              >
                DRIVER
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section with Background */}
      <section className="relative min-h-screen">
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/Screenshot 2025-11-26 at 04.08.42.png')",
            filter: 'brightness(0.4)'
          }}
        />

        {/* Content Overlay */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16">
          <div className="flex flex-col lg:flex-row items-start justify-between gap-8 lg:gap-12">
            {/* Left Side - Hero Text */}
            <div className="flex-1 pt-4 sm:pt-12">
              {/* Operational Status Badge */}
              <div className="inline-flex items-center space-x-2 bg-zinc-900/60 backdrop-blur-sm border border-zinc-700 rounded-full px-4 py-2 mb-12">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-zinc-300 text-xs tracking-wider">OPERATIONAL STATUS: ACTIVE</span>
              </div>

              {/* Main Headline */}
              <div className="space-y-4">
                <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-8xl leading-[0.9] font-medium text-white tracking-tighter">
                  ELITE PERFORMANCE.
                  <br />
                  <span className="text-[#626041]">GLOBAL TRAVEL</span>
                </h1>
              </div>
            </div>

            {/* Right Side - Form Card */}
            <div className="w-full lg:max-w-md">
              {step === 1 ? (
                <div className="bg-zinc-900/40 backdrop-blur-sm border border-zinc-700/50 rounded-lg p-4 sm:p-8">
                  <div className="flex items-center space-x-2 mb-6">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <h3 className="text-white text-sm tracking-widest">TRANSFER DETAILS</h3>
                  </div>

                  <form onSubmit={handleContinue} className="space-y-4">
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                      <input
                        type="text"
                        name="pickupAddress"
                        value={formData.pickupAddress}
                        onChange={handleChange}
                        required
                        className="w-full pl-10 pr-4 py-3 bg-transparent border border-zinc-700 text-white placeholder-gray-500 focus:outline-none focus:border-zinc-600"
                        placeholder="PICK-UP LOCATION"
                      />
                    </div>

                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                      <input
                        type="text"
                        name="dropoffAddress"
                        value={formData.dropoffAddress}
                        onChange={handleChange}
                        required
                        className="w-full pl-10 pr-4 py-3 bg-transparent border border-zinc-700 text-white placeholder-gray-500 focus:outline-none focus:border-zinc-600"
                        placeholder="DROP-OFF LOCATION"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={!isStep1Valid}
                      className="w-full py-3 bg-[#9a8b6f] text-white tracking-widest hover:bg-[#8a7b5f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                    >
                      <span>CONTINUE</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </form>
                </div>
              ) : (
                <div className="bg-zinc-900/40 backdrop-blur-sm border border-zinc-700/50 rounded-lg p-4 sm:p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                      <h3 className="text-white text-sm tracking-widest">GUEST INFORMATION</h3>
                    </div>
                    <button
                      onClick={() => setStep(1)}
                      className="text-gray-400 hover:text-white text-sm tracking-wider"
                    >
                      BACK
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                        className="px-4 py-3 bg-transparent border border-zinc-700 text-white placeholder-gray-500 focus:outline-none focus:border-zinc-600"
                        placeholder="FULL NAME"
                      />
                      <input
                        type="tel"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleChange}
                        required
                        className="px-4 py-3 bg-transparent border border-zinc-700 text-white placeholder-gray-500 focus:outline-none focus:border-zinc-600"
                        placeholder="PHONE"
                      />
                    </div>

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-transparent border border-zinc-700 text-white placeholder-gray-500 focus:outline-none focus:border-zinc-600"
                      placeholder="EMAIL ADDRESS"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-zinc-400" />
                        <input
                          type="date"
                          name="pickupDate"
                          value={formData.pickupDate}
                          onChange={handleChange}
                          required
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full pl-10 pr-4 py-3 bg-transparent border border-zinc-700 text-white placeholder-gray-500 focus:outline-none focus:border-zinc-600 [color-scheme:dark]"
                        />
                      </div>
                      <div className="relative">
                        <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-zinc-400" />
                        <input
                          type="time"
                          name="pickupTime"
                          value={formData.pickupTime}
                          onChange={handleChange}
                          required
                          className="w-full pl-10 pr-4 py-3 bg-transparent border border-zinc-700 text-white placeholder-gray-500 focus:outline-none focus:border-zinc-600 [color-scheme:dark]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="relative">
                        <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-zinc-400" />
                        <select
                          name="passengerCount"
                          value={formData.passengerCount}
                          onChange={handleChange}
                          required
                          className="w-full pl-10 pr-4 py-3 bg-transparent border border-zinc-700 text-white placeholder-gray-500 focus:outline-none focus:border-zinc-600 appearance-none"
                        >
                          {[1,2,3,4,5,6,7,8,9,10].map(num => (
                            <option key={num} value={num} className="bg-zinc-900">{num} PAX</option>
                          ))}
                        </select>
                      </div>
                      <div className="relative">
                        <CarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-zinc-400" />
                        <select
                          name="vehicleType"
                          value={formData.vehicleType}
                          onChange={handleChange}
                          required
                          className="w-full pl-10 pr-4 py-3 bg-transparent border border-zinc-700 text-white placeholder-gray-500 focus:outline-none focus:border-zinc-600 appearance-none"
                        >
                          <option value="" className="bg-zinc-900">VEHICLE</option>
                          {carTypeOptions.map(option => (
                            <option key={option.value} value={option.value} className="bg-zinc-900">
                              {option.label.split(' – ')[0].toUpperCase()}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <input
                      type="text"
                      name="flightNumber"
                      value={formData.flightNumber}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-transparent border border-zinc-700 text-white placeholder-gray-500 focus:outline-none focus:border-zinc-600"
                      placeholder="FLIGHT NUMBER (OPTIONAL)"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="flex items-center p-3 border border-zinc-700 bg-transparent hover:border-zinc-600 transition-colors cursor-pointer">
                        <input
                          type="checkbox"
                          name="childSeat"
                          checked={formData.childSeat}
                          onChange={handleChange}
                          className="w-4 h-4 text-[#9a8b6f] bg-zinc-800 border-zinc-600 rounded focus:ring-[#9a8b6f]"
                        />
                        <div className="ml-3">
                          <div className="text-white text-sm tracking-wide">CHILD SEAT</div>
                          <div className="text-xs text-gray-500">Under 4 years</div>
                        </div>
                      </label>

                      <label className="flex items-center p-3 border border-zinc-700 bg-transparent hover:border-zinc-600 transition-colors cursor-pointer">
                        <input
                          type="checkbox"
                          name="boosterSeat"
                          checked={formData.boosterSeat}
                          onChange={handleChange}
                          className="w-4 h-4 text-[#9a8b6f] bg-zinc-800 border-zinc-600 rounded focus:ring-[#9a8b6f]"
                        />
                        <div className="ml-3">
                          <div className="text-white text-sm tracking-wide">BOOSTER SEAT</div>
                          <div className="text-xs text-gray-500">4-8 years</div>
                        </div>
                      </label>
                    </div>

                    <textarea
                      name="specialNotes"
                      value={formData.specialNotes}
                      onChange={handleChange}
                      rows={3}
                      className="w-full px-4 py-3 bg-transparent border border-zinc-700 text-white placeholder-gray-500 focus:outline-none focus:border-zinc-600 resize-none"
                      placeholder="SPECIAL NOTES (OPTIONAL)"
                    />

                    <button
                      type="submit"
                      disabled={!isFormValid}
                      className="shiny-cta w-full focus:outline-none"
                    >
                      <span>REQUEST OFFERS</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works - Client Journey Section */}
      <section className="relative bg-black py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-20">
            <div className="inline-flex items-center space-x-2 bg-zinc-900/60 backdrop-blur-sm border border-zinc-700 rounded-full px-6 py-2 mb-8">
              <div className="w-2 h-2 bg-[#9a8b6f] rounded-full"></div>
              <span className="text-zinc-300 text-xs tracking-widest">YOUR JOURNEY</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-medium text-white tracking-tight mb-6">
              HOW IT <span className="text-[#9a8b6f]">WORKS</span>
            </h2>
            <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
              From your initial request to accepting the perfect driver—here's your seamless transfer experience
            </p>
          </div>

          {/* Timeline */}
          <div className="relative">
            {/* Vertical Line */}
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-[#9a8b6f] via-zinc-700 to-zinc-900 hidden md:block"></div>

            {/* Animated Beam */}
            <div className="timeline-beam hidden md:block"></div>

            {/* Step 1 - Submit Request */}
            <div className="relative mb-24">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
                <div className="md:w-1/2 md:pr-12 md:text-right">
                  <div className="bg-zinc-900/40 backdrop-blur-sm border border-zinc-700/50 rounded-lg p-8 hover:border-[#9a8b6f] transition-all duration-300">
                    <div className="inline-flex items-center space-x-2 mb-4">
                      <FileText className="w-5 h-5 text-[#9a8b6f]" />
                      <span className="text-[#9a8b6f] text-sm tracking-widest">STEP 01</span>
                    </div>
                    <h3 className="text-2xl font-medium text-white mb-4">Submit Your Request</h3>
                    <p className="text-zinc-400 leading-relaxed mb-4">
                      Fill out the transfer form with your pickup and drop-off locations, date, time, and passenger details. Include any special requirements such as child seats or luggage capacity.
                    </p>
                    <div className="flex flex-wrap gap-2 md:justify-end">
                      <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-xs rounded-full border border-zinc-700">
                        Contact Info
                      </span>
                      <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-xs rounded-full border border-zinc-700">
                        Trip Details
                      </span>
                      <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-xs rounded-full border border-zinc-700">
                        Vehicle Type
                      </span>
                    </div>
                  </div>
                </div>
                <div className="absolute left-8 md:left-1/2 transform md:-translate-x-1/2 w-16 h-16 bg-zinc-900 border-4 border-[#9a8b6f] rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-xl">1</span>
                </div>
                <div className="md:w-1/2 md:pl-12"></div>
              </div>
            </div>

            {/* Step 2 - Review Offers */}
            <div className="relative mb-24">
              <div className="flex flex-col md:flex-row-reverse items-start md:items-center gap-8">
                <div className="md:w-1/2 md:pl-12">
                  <div className="bg-zinc-900/40 backdrop-blur-sm border border-zinc-700/50 rounded-lg p-8 hover:border-[#9a8b6f] transition-all duration-300">
                    <div className="inline-flex items-center space-x-2 mb-4">
                      <CarIcon className="w-5 h-5 text-[#9a8b6f]" />
                      <span className="text-[#9a8b6f] text-sm tracking-widest">STEP 02</span>
                    </div>
                    <h3 className="text-2xl font-medium text-white mb-4">Receive Multiple Offers</h3>
                    <p className="text-zinc-400 leading-relaxed mb-4">
                      Verified drivers review your request and submit competitive offers within minutes. Each offer includes the driver's profile, vehicle details, pricing, and estimated arrival time.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-xs rounded-full border border-zinc-700">
                        Driver Profile
                      </span>
                      <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-xs rounded-full border border-zinc-700">
                        Pricing
                      </span>
                      <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-xs rounded-full border border-zinc-700">
                        Vehicle Info
                      </span>
                    </div>
                  </div>
                </div>
                <div className="absolute left-8 md:left-1/2 transform md:-translate-x-1/2 w-16 h-16 bg-zinc-900 border-4 border-[#9a8b6f] rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-xl">2</span>
                </div>
                <div className="md:w-1/2 md:pr-12"></div>
              </div>
            </div>

            {/* Step 3 - Compare & Choose */}
            <div className="relative mb-24">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
                <div className="md:w-1/2 md:pr-12 md:text-right">
                  <div className="bg-zinc-900/40 backdrop-blur-sm border border-zinc-700/50 rounded-lg p-8 hover:border-[#9a8b6f] transition-all duration-300">
                    <div className="inline-flex items-center space-x-2 mb-4">
                      <Users className="w-5 h-5 text-[#9a8b6f]" />
                      <span className="text-[#9a8b6f] text-sm tracking-widest">STEP 03</span>
                    </div>
                    <h3 className="text-2xl font-medium text-white mb-4">Compare & Select</h3>
                    <p className="text-zinc-400 leading-relaxed mb-4">
                      Review all offers side-by-side in your dashboard. Compare drivers based on price, ratings, vehicle type, and availability. See full driver profiles including experience and customer reviews.
                    </p>
                    <div className="flex flex-wrap gap-2 md:justify-end">
                      <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-xs rounded-full border border-zinc-700">
                        Price Comparison
                      </span>
                      <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-xs rounded-full border border-zinc-700">
                        Driver Ratings
                      </span>
                      <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-xs rounded-full border border-zinc-700">
                        Vehicle Photos
                      </span>
                    </div>
                  </div>
                </div>
                <div className="absolute left-8 md:left-1/2 transform md:-translate-x-1/2 w-16 h-16 bg-zinc-900 border-4 border-[#9a8b6f] rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-xl">3</span>
                </div>
                <div className="md:w-1/2 md:pl-12"></div>
              </div>
            </div>

            {/* Step 4 - Accept Offer */}
            <div className="relative mb-24">
              <div className="flex flex-col md:flex-row-reverse items-start md:items-center gap-8">
                <div className="md:w-1/2 md:pl-12">
                  <div className="bg-zinc-900/40 backdrop-blur-sm border border-zinc-700/50 rounded-lg p-8 hover:border-[#9a8b6f] transition-all duration-300">
                    <div className="inline-flex items-center space-x-2 mb-4">
                      <Phone className="w-5 h-5 text-[#9a8b6f]" />
                      <span className="text-[#9a8b6f] text-sm tracking-widest">STEP 04</span>
                    </div>
                    <h3 className="text-2xl font-medium text-white mb-4">Accept Your Driver</h3>
                    <p className="text-zinc-400 leading-relaxed mb-4">
                      Found the perfect match? Accept the offer with one click. Your driver's contact information is instantly shared, and they'll receive notification to prepare for your transfer.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-xs rounded-full border border-zinc-700">
                        Instant Confirmation
                      </span>
                      <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-xs rounded-full border border-zinc-700">
                        Contact Exchange
                      </span>
                      <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-xs rounded-full border border-zinc-700">
                        Trip Secured
                      </span>
                    </div>
                  </div>
                </div>
                <div className="absolute left-8 md:left-1/2 transform md:-translate-x-1/2 w-16 h-16 bg-zinc-900 border-4 border-[#9a8b6f] rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-xl">4</span>
                </div>
                <div className="md:w-1/2 md:pr-12"></div>
              </div>
            </div>

            {/* Step 5 - Enjoy Your Ride */}
            <div className="relative">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
                <div className="md:w-1/2 md:pr-12 md:text-right">
                  <div className="bg-gradient-to-br from-[#9a8b6f]/20 to-zinc-900/40 backdrop-blur-sm border border-[#9a8b6f] rounded-lg p-8">
                    <div className="inline-flex items-center space-x-2 mb-4">
                      <ArrowRight className="w-5 h-5 text-[#9a8b6f]" />
                      <span className="text-[#9a8b6f] text-sm tracking-widest">STEP 05</span>
                    </div>
                    <h3 className="text-2xl font-medium text-white mb-4">Enjoy Your Transfer</h3>
                    <p className="text-zinc-400 leading-relaxed mb-4">
                      Relax and enjoy your ride. Your professional driver will be on time, ready to assist with luggage, and ensure a comfortable journey to your destination. All details are confirmed in advance.
                    </p>
                    <div className="flex flex-wrap gap-2 md:justify-end">
                      <span className="px-3 py-1 bg-[#9a8b6f]/20 text-[#9a8b6f] text-xs rounded-full border border-[#9a8b6f]/50">
                        Professional Service
                      </span>
                      <span className="px-3 py-1 bg-[#9a8b6f]/20 text-[#9a8b6f] text-xs rounded-full border border-[#9a8b6f]/50">
                        On-Time Arrival
                      </span>
                      <span className="px-3 py-1 bg-[#9a8b6f]/20 text-[#9a8b6f] text-xs rounded-full border border-[#9a8b6f]/50">
                        Safe Journey
                      </span>
                    </div>
                  </div>
                </div>
                <div className="absolute left-8 md:left-1/2 transform md:-translate-x-1/2 w-16 h-16 bg-[#9a8b6f] border-4 border-[#9a8b6f] rounded-full flex items-center justify-center shadow-lg shadow-[#9a8b6f]/50">
                  <span className="text-white font-bold text-xl">5</span>
                </div>
                <div className="md:w-1/2 md:pl-12"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="relative bg-zinc-950 py-24 border-t border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-zinc-900/60 backdrop-blur-sm border border-zinc-700 rounded-full px-6 py-2 mb-8">
              <div className="w-2 h-2 bg-[#9a8b6f] rounded-full animate-pulse"></div>
              <span className="text-zinc-300 text-xs tracking-widest">ELITE ADVANTAGES</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-medium text-white tracking-tight mb-6">
              WHY CLIENTS <span className="text-[#9a8b6f]">TRUST US</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Verified Drivers */}
            <div className="group bg-zinc-900/40 backdrop-blur-sm border border-zinc-700/50 rounded-lg p-8 hover:border-[#9a8b6f] transition-all duration-300">
              <div className="w-14 h-14 bg-[#9a8b6f]/10 rounded-full flex items-center justify-center mb-6 group-hover:bg-[#9a8b6f]/20 transition-colors">
                <User className="w-7 h-7 text-[#9a8b6f]" />
              </div>
              <h3 className="text-xl font-medium text-white mb-4">Verified Drivers Only</h3>
              <p className="text-zinc-400 leading-relaxed">
                Every driver undergoes thorough background checks and verification. Our admin team personally approves each driver to ensure your safety and comfort.
              </p>
            </div>

            {/* Competitive Pricing */}
            <div className="group bg-zinc-900/40 backdrop-blur-sm border border-zinc-700/50 rounded-lg p-8 hover:border-[#9a8b6f] transition-all duration-300">
              <div className="w-14 h-14 bg-[#9a8b6f]/10 rounded-full flex items-center justify-center mb-6 group-hover:bg-[#9a8b6f]/20 transition-colors">
                <Mail className="w-7 h-7 text-[#9a8b6f]" />
              </div>
              <h3 className="text-xl font-medium text-white mb-4">Competitive Pricing</h3>
              <p className="text-zinc-400 leading-relaxed">
                Receive multiple offers from qualified drivers competing for your business. Compare prices and choose the best value for your transfer needs.
              </p>
            </div>

            {/* 24/7 Support */}
            <div className="group bg-zinc-900/40 backdrop-blur-sm border border-zinc-700/50 rounded-lg p-8 hover:border-[#9a8b6f] transition-all duration-300">
              <div className="w-14 h-14 bg-[#9a8b6f]/10 rounded-full flex items-center justify-center mb-6 group-hover:bg-[#9a8b6f]/20 transition-colors">
                <Clock className="w-7 h-7 text-[#9a8b6f]" />
              </div>
              <h3 className="text-xl font-medium text-white mb-4">24/7 Availability</h3>
              <p className="text-zinc-400 leading-relaxed">
                Need a transfer at any time? Our platform operates around the clock. Submit requests and receive offers anytime, day or night.
              </p>
            </div>

            {/* Transparent Process */}
            <div className="group bg-zinc-900/40 backdrop-blur-sm border border-zinc-700/50 rounded-lg p-8 hover:border-[#9a8b6f] transition-all duration-300">
              <div className="w-14 h-14 bg-[#9a8b6f]/10 rounded-full flex items-center justify-center mb-6 group-hover:bg-[#9a8b6f]/20 transition-colors">
                <FileText className="w-7 h-7 text-[#9a8b6f]" />
              </div>
              <h3 className="text-xl font-medium text-white mb-4">Transparent Process</h3>
              <p className="text-zinc-400 leading-relaxed">
                No hidden fees or surprises. See all costs upfront in driver offers. What you see is what you pay—complete transparency guaranteed.
              </p>
            </div>

            {/* Instant Communication */}
            <div className="group bg-zinc-900/40 backdrop-blur-sm border border-zinc-700/50 rounded-lg p-8 hover:border-[#9a8b6f] transition-all duration-300">
              <div className="w-14 h-14 bg-[#9a8b6f]/10 rounded-full flex items-center justify-center mb-6 group-hover:bg-[#9a8b6f]/20 transition-colors">
                <Phone className="w-7 h-7 text-[#9a8b6f]" />
              </div>
              <h3 className="text-xl font-medium text-white mb-4">Direct Communication</h3>
              <p className="text-zinc-400 leading-relaxed">
                Once you accept an offer, contact details are instantly shared. Communicate directly with your driver for special requests or updates.
              </p>
            </div>

            {/* Quality Fleet */}
            <div className="group bg-zinc-900/40 backdrop-blur-sm border border-zinc-700/50 rounded-lg p-8 hover:border-[#9a8b6f] transition-all duration-300">
              <div className="w-14 h-14 bg-[#9a8b6f]/10 rounded-full flex items-center justify-center mb-6 group-hover:bg-[#9a8b6f]/20 transition-colors">
                <CarIcon className="w-7 h-7 text-[#9a8b6f]" />
              </div>
              <h3 className="text-xl font-medium text-white mb-4">Premium Vehicles</h3>
              <p className="text-zinc-400 leading-relaxed">
                From standard sedans to executive vehicles and spacious vans—choose from a diverse fleet of well-maintained, comfortable vehicles.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative bg-black py-24 border-t border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-[#9a8b6f]/10 via-zinc-900/40 to-zinc-900/40 backdrop-blur-sm border border-[#9a8b6f]/30 rounded-2xl p-12 md:p-16 text-center">
            <h2 className="text-3xl md:text-5xl font-medium text-white tracking-tight mb-6">
              READY FOR YOUR NEXT <span className="text-[#9a8b6f]">TRANSFER?</span>
            </h2>
            <p className="text-zinc-400 text-lg max-w-2xl mx-auto mb-8">
              Join thousands of satisfied clients who trust our platform for reliable, professional transfer services. Start your journey today.
            </p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center space-x-3 px-10 py-4 bg-[#9a8b6f] text-white tracking-widest hover:bg-[#8a7b5f] transition-all duration-300 group"
            >
              <span>GET STARTED</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-zinc-950 border-t border-zinc-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-white text-lg font-light tracking-wider mb-4">
              GetTransferOffer
            </div>
            <p className="text-zinc-500 text-sm">
              © 2025 GetTransferOffer. Elite transfer services worldwide.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
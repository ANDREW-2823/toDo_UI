import React, { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";

const CustomDatePicker = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const popoverRef = useRef(null);

  // Parse the initial value if provided, else use current date for the calendar view
  useEffect(() => {
    if (value) {
      const parsed = new Date(value);
      if (!isNaN(parsed)) {
        setCurrentDate(parsed);
      }
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleDateSelect = (day) => {
    const selectedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    // Format to YYYY-MM-DD
    const yyyy = selectedDate.getFullYear();
    const mm = String(selectedDate.getMonth() + 1).padStart(2, "0");
    const dd = String(selectedDate.getDate()).padStart(2, "0");
    onChange(`${yyyy}-${mm}-${dd}`);
    setIsOpen(false);
  };

  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const totalDays = daysInMonth(year, month);
    const startDay = firstDayOfMonth(year, month);

    const days = [];
    const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

    // Header (Weekdays)
    const header = weekDays.map((day) => (
      <div key={day} className="text-[10px] font-black text-gray-500 uppercase tracking-widest text-center py-2">
        {day}
      </div>
    ));

    // Empty slots before the 1st of the month
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="p-2"></div>);
    }

    // Days of the month
    for (let i = 1; i <= totalDays; i++) {
      const isSelected = value && new Date(value).toDateString() === new Date(year, month, i).toDateString();
      const isToday = new Date().toDateString() === new Date(year, month, i).toDateString();

      days.push(
        <button
          key={`day-${i}`}
          type="button"
          onClick={() => handleDateSelect(i)}
          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all hover:scale-110 active:scale-95 ${
            isSelected
              ? "bg-yellow-400 text-black shadow-[0_0_15px_rgba(253,224,71,0.4)]"
              : isToday
              ? "bg-white/10 text-white"
              : "text-gray-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          {i}
        </button>
      );
    }

    return (
      <div className="w-full">
        <div className="grid grid-cols-7 gap-1 mb-2">{header}</div>
        <div className="grid grid-cols-7 gap-1 justify-items-center">{days}</div>
      </div>
    );
  };

  const formattedDisplay = value 
    ? new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "Select a date";

  return (
    <div className="relative" ref={popoverRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-14 px-4 bg-[#111118] border border-white/10 rounded-xl text-white outline-none transition-all focus:border-yellow-400 focus:bg-[#1a1a24] hover:bg-[#1a1a24] text-sm font-black uppercase tracking-wider flex items-center justify-between group"
      >
        <span className={value ? "text-white" : "text-gray-500"}>
          {formattedDisplay}
        </span>
        <CalendarIcon size={16} className="text-gray-500 group-hover:text-yellow-400 transition-colors" />
      </button>

      {/* Popover */}
      {isOpen && (
        <div className="absolute z-[100] bottom-full mb-2 left-0 w-[280px] bg-[#0a0a0f] border border-white/10 rounded-2xl shadow-[0_32px_64px_-12px_rgba(0,0,0,0.9)] p-4 animate-in fade-in zoom-in-95 duration-200">
          
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-black text-white tracking-wider">
              {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          {renderCalendar()}

          {/* Quick Actions */}
          <div className="mt-4 pt-4 border-t border-white/5 flex justify-between">
            <button
              type="button"
              onClick={() => { onChange(""); setIsOpen(false); }}
              className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-red-400 transition-colors"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => {
                const today = new Date();
                const yyyy = today.getFullYear();
                const mm = String(today.getMonth() + 1).padStart(2, "0");
                const dd = String(today.getDate()).padStart(2, "0");
                onChange(`${yyyy}-${mm}-${dd}`);
                setIsOpen(false);
              }}
              className="text-[10px] font-black uppercase tracking-widest text-yellow-400 hover:text-yellow-300 transition-colors"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomDatePicker;

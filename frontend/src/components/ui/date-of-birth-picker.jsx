import React, { useState, useEffect } from 'react';
import { Button } from './button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';

// Generate arrays for dropdown options
const generateYears = () => {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let year = currentYear; year >= currentYear - 100; year--) {
    years.push(year);
  }
  return years;
};

const generateMonths = () => [
  { value: 0, label: 'January' },
  { value: 1, label: 'February' },
  { value: 2, label: 'March' },
  { value: 3, label: 'April' },
  { value: 4, label: 'May' },
  { value: 5, label: 'June' },
  { value: 6, label: 'July' },
  { value: 7, label: 'August' },
  { value: 8, label: 'September' },
  { value: 9, label: 'October' },
  { value: 10, label: 'November' },
  { value: 11, label: 'December' }
];

const generateDays = (month, year) => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = [];
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(day);
  }
  return days;
};

export const DateOfBirthPicker = ({ value, onSelect, disabled = false, placeholder = "Select date of birth" }) => {
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedDay, setSelectedDay] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const years = generateYears();
  const months = generateMonths();

  // Initialize from existing value
  useEffect(() => {
    if (value) {
      const date = new Date(value);
      setSelectedYear(date.getFullYear().toString());
      setSelectedMonth(date.getMonth().toString());
      setSelectedDay(date.getDate().toString());
    } else {
      setSelectedYear('');
      setSelectedMonth('');
      setSelectedDay('');
    }
  }, [value]);

  // Generate days based on selected month and year
  const availableDays = selectedYear && selectedMonth !== '' 
    ? generateDays(parseInt(selectedMonth), parseInt(selectedYear))
    : [];

  // Handle date selection
  const handleDateChange = (type, newValue) => {
    let newYear = selectedYear;
    let newMonth = selectedMonth;
    let newDay = selectedDay;

    if (type === 'year') {
      newYear = newValue;
      setSelectedYear(newValue);
      
      // Reset day if it becomes invalid for the new year
      if (newMonth !== '' && newDay && parseInt(newDay) > generateDays(parseInt(newMonth), parseInt(newValue)).length) {
        newDay = '';
        setSelectedDay('');
      }
    } else if (type === 'month') {
      newMonth = newValue;
      setSelectedMonth(newValue);
      
      // Reset day if it becomes invalid for the new month
      if (newYear && newDay && parseInt(newDay) > generateDays(parseInt(newValue), parseInt(newYear)).length) {
        newDay = '';
        setSelectedDay('');
      }
    } else if (type === 'day') {
      newDay = newValue;
      setSelectedDay(newValue);
    }

    // Create complete date if all parts are selected
    if (newYear && newMonth !== '' && newDay) {
      const newDate = new Date(parseInt(newYear), parseInt(newMonth), parseInt(newDay));
      onSelect(newDate);
      setIsOpen(false);
    }
  };

  const clearDate = () => {
    setSelectedYear('');
    setSelectedMonth('');
    setSelectedDay('');
    onSelect(null);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-start text-left font-normal"
          disabled={disabled}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {value ? format(value, 'dd/MM/yyyy') : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-4" align="start">
        <div className="space-y-4">
          <div className="text-sm font-medium">Select Date of Birth</div>
          
          {/* Year Selection */}
          <div className="space-y-2">
            <label className="text-sm text-slate-600">Year</label>
            <Select value={selectedYear} onValueChange={(value) => handleDateChange('year', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select year" />
              </SelectTrigger>
              <SelectContent className="max-h-[200px]">
                {years.map(year => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Month Selection */}
          <div className="space-y-2">
            <label className="text-sm text-slate-600">Month</label>
            <Select 
              value={selectedMonth} 
              onValueChange={(value) => handleDateChange('month', value)}
              disabled={!selectedYear}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select month" />
              </SelectTrigger>
              <SelectContent>
                {months.map(month => (
                  <SelectItem key={month.value} value={month.value.toString()}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Day Selection */}
          <div className="space-y-2">
            <label className="text-sm text-slate-600">Day</label>
            <Select 
              value={selectedDay} 
              onValueChange={(value) => handleDateChange('day', value)}
              disabled={!selectedYear || selectedMonth === ''}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select day" />
              </SelectTrigger>
              <SelectContent className="max-h-[200px]">
                {availableDays.map(day => (
                  <SelectItem key={day} value={day.toString()}>
                    {day}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-between pt-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={clearDate}
              disabled={!value}
            >
              Clear
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setIsOpen(false)}
            >
              Close
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};
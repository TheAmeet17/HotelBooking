# 🧪 Booking System Testing Checklist

## Pre-Testing Setup

- [ ] Backend server is running (default: http://localhost:5000)
- [ ] Frontend server is running (default: http://localhost:5173)
- [ ] Database is connected and migrations are applied
- [ ] At least one hotel with rooms exists in the database
- [ ] Test user account is created and can log in

---

## 1. Create Booking Functionality

### Test Case 1.1: Open Booking Modal
- [ ] Navigate to a hotel detail page
- [ ] Verify at least one room is displayed
- [ ] Click "Book Room" button on a room
- [ ] Booking modal should open

### Test Case 1.2: Date Selection
- [ ] Try to select a date in the past (should be blocked by date input)
- [ ] Select today as check-in date (should work)
- [ ] Select tomorrow as check-out date (should work)
- [ ] Try to select check-out date before check-in (should auto-adjust)
- [ ] Verify "nights" calculation displays correctly
- [ ] Verify total amount updates based on nights

### Test Case 1.3: Form Validation
- [ ] Try to submit with empty dates (should show HTML5 validation)
- [ ] Enter 0 guests (should show validation)
- [ ] Enter more than 10 guests (should show validation)
- [ ] Enter 2 guests (should work)

### Test Case 1.4: Booking Creation
- [ ] Fill all required fields with valid data
- [ ] Click "Confirm Booking"
- [ ] Verify loading state (button shows "Booking...")
- [ ] Verify success message appears
- [ ] Verify redirect to "My Bookings" page (after 2 seconds)
- [ ] Verify new booking appears in the list

### Test Case 1.5: Authentication Check
- [ ] Log out of the application
- [ ] Try to book a room (should redirect to login)
- [ ] Log back in
- [ ] Complete booking (should work)

### Test Case 1.6: Room Availability Blocking
- [ ] Create a booking for Room A (Dec 1-5)
- [ ] Try to create another booking for Room A (Dec 3-7) (should fail - conflict)
- [ ] Try to create booking for Room A (Nov 28-Dec 2) (should fail - conflict)
- [ ] Try to create booking for Room A (Dec 6-10) (should work - no conflict)

---

## 2. View User Bookings

### Test Case 2.1: Bookings Page Access
- [ ] Click on user menu/avatar
- [ ] Click "My Bookings"
- [ ] Page should load at `/user/bookings`
- [ ] Verify page title shows "My Bookings"

### Test Case 2.2: Statistics Display
- [ ] Verify "Total Bookings" shows correct count
- [ ] Verify "Upcoming" shows future bookings count
- [ ] Verify "Past Stays" shows past bookings count
- [ ] Verify "Cancelled" shows cancelled bookings count

### Test Case 2.3: Bookings List Display
- [ ] Verify all bookings are displayed
- [ ] Each booking card shows:
  - [ ] Hotel name
  - [ ] Location
  - [ ] Room type
  - [ ] Check-in date (formatted correctly)
  - [ ] Check-out date (formatted correctly)
  - [ ] Number of nights
  - [ ] Total amount
  - [ ] Payment status badge
  - [ ] Booking creation date

### Test Case 2.4: Booking Card Status Indicators
- [ ] Upcoming booking shows blue "Upcoming Stay" banner
- [ ] Past booking shows gray "Completed" banner
- [ ] Cancelled booking shows no banner but red status badge
- [ ] Status badges have correct colors and icons

### Test Case 2.5: Empty States
- [ ] Create new user with no bookings
- [ ] Navigate to "My Bookings"
- [ ] Verify empty state message displays
- [ ] Verify "Browse Hotels" button is present
- [ ] Click button, should navigate to search/home

---

## 3. Filter and Search Functionality

### Test Case 3.1: Filter by Status
- [ ] Click "All" filter (should show all bookings)
- [ ] Click "Upcoming" filter (should show only future bookings)
- [ ] Click "Past" filter (should show only past bookings)
- [ ] Click "Pending" filter (should show only pending payment bookings)
- [ ] Click "Cancelled" filter (should show only cancelled bookings)
- [ ] Verify booking count updates with each filter

### Test Case 3.2: Search Functionality
- [ ] Enter hotel name in search box (should filter results)
- [ ] Enter location in search box (should filter results)
- [ ] Enter room type in search box (should filter results)
- [ ] Clear search box (should show all bookings again)
- [ ] Try search with no results (should show "No bookings found")

### Test Case 3.3: Combined Filter and Search
- [ ] Select "Upcoming" filter
- [ ] Enter hotel name in search
- [ ] Verify both filters apply simultaneously
- [ ] Clear search (filter should still apply)
- [ ] Click "All" (search should still apply)

---

## 4. Cancel Booking Functionality

### Test Case 4.1: Cancel Button Visibility
- [ ] Find upcoming booking (should have "Cancel Booking" button)
- [ ] Find past booking (should NOT have "Cancel Booking" button)
- [ ] Find cancelled booking (should NOT have "Cancel Booking" button)

### Test Case 4.2: Cancel Modal
- [ ] Click "Cancel Booking" on upcoming booking
- [ ] Cancel modal should open
- [ ] Verify modal shows:
  - [ ] Hotel name
  - [ ] Check-in date
  - [ ] Check-out date
  - [ ] Total amount
  - [ ] Cancellation policy notice

### Test Case 4.3: Cancel Confirmation
- [ ] Click "Keep Booking" (modal should close, booking unchanged)
- [ ] Open cancel modal again
- [ ] Click "Cancel Booking"
- [ ] Verify loading state (button shows "Cancelling...")
- [ ] Verify success message appears
- [ ] Verify booking status changes to "cancelled"
- [ ] Verify booking card updates (no more cancel button)
- [ ] Verify statistics update (cancelled count increases)

### Test Case 4.4: Cancel Error Handling
- [ ] Simulate network error (disconnect internet)
- [ ] Try to cancel booking
- [ ] Verify error message displays
- [ ] Verify user can retry

---

## 5. Responsive Design

### Test Case 5.1: Mobile View (< 640px)
- [ ] Open booking modal (should fit on screen)
- [ ] View bookings page (should stack vertically)
- [ ] Statistics cards should stack
- [ ] Filter buttons should be responsive
- [ ] Booking cards should be full width
- [ ] All text should be readable

### Test Case 5.2: Tablet View (640px - 1024px)
- [ ] Bookings should show in 2 columns
- [ ] Modal should be centered
- [ ] Navigation should be accessible

### Test Case 5.3: Desktop View (> 1024px)
- [ ] Bookings should show in 3 columns
- [ ] Full layout with sidebar
- [ ] All features accessible

---

## 6. Error Handling

### Test Case 6.1: Network Errors
- [ ] Disconnect internet
- [ ] Try to load bookings (should show error with retry)
- [ ] Click retry (should attempt to reload)
- [ ] Reconnect internet
- [ ] Click retry (should load successfully)

### Test Case 6.2: API Errors
- [ ] Try to book unavailable room (should show error)
- [ ] Try to book with invalid dates (should show error)
- [ ] Try to cancel already cancelled booking (should show error)

### Test Case 6.3: Authentication Errors
- [ ] Clear auth token from localStorage
- [ ] Try to view bookings (should redirect to login)
- [ ] Try to create booking (should redirect to login)

---

## 7. User Experience

### Test Case 7.1: Loading States
- [ ] Verify spinner shows while loading bookings
- [ ] Verify button disabled during booking creation
- [ ] Verify button disabled during cancellation
- [ ] Verify loading text updates

### Test Case 7.2: Success Feedback
- [ ] Booking creation shows success message
- [ ] Booking cancellation shows success message
- [ ] Messages auto-dismiss after 5 seconds

### Test Case 7.3: Transitions and Animations
- [ ] Modal open/close is smooth
- [ ] Filter button transitions work
- [ ] Hover effects on cards work
- [ ] Status badges animate properly

### Test Case 7.4: Accessibility
- [ ] Tab through form fields (keyboard navigation works)
- [ ] Screen reader can read booking details
- [ ] Form labels are properly associated
- [ ] Error messages are announced

---

## 8. Data Validation

### Test Case 8.1: Date Validation
- [ ] Check-in must be today or future
- [ ] Check-out must be after check-in
- [ ] Booking duration calculated correctly
- [ ] Date conflicts detected properly

### Test Case 8.2: Amount Calculation
- [ ] Price per night × nights = total amount
- [ ] Amount displays with 2 decimal places
- [ ] Currency symbol shows correctly

### Test Case 8.3: Status Validation
- [ ] Only upcoming bookings can be cancelled
- [ ] Past bookings show as completed
- [ ] Cancelled bookings maintain cancelled status

---

## 9. Integration Testing

### Test Case 9.1: Hotel Detail → Booking → My Bookings
- [ ] Start at hotel detail page
- [ ] Create a booking
- [ ] Verify redirect to My Bookings
- [ ] Verify new booking appears
- [ ] Go back to hotel detail
- [ ] Verify room still shows as available (for different dates)

### Test Case 9.2: Multi-User Scenario
- [ ] User A creates booking for Room 1 (Dec 1-5)
- [ ] User B tries to book Room 1 (Dec 3-7) - should fail
- [ ] User B books Room 1 (Dec 10-15) - should succeed
- [ ] Both users can see their own bookings

---

## 10. Performance Testing

### Test Case 10.1: Large Dataset
- [ ] Create 50+ bookings
- [ ] Verify page loads in reasonable time
- [ ] Verify filters work quickly
- [ ] Verify search is responsive

### Test Case 10.2: Concurrent Operations
- [ ] Open booking modal
- [ ] Start creating booking
- [ ] Open cancel modal for another booking
- [ ] Verify no conflicts

---

## Testing Results Template

| Test Case | Status | Notes |
|-----------|--------|-------|
| 1.1 - Open Modal | ⬜ PASS / ⬜ FAIL | |
| 1.2 - Date Selection | ⬜ PASS / ⬜ FAIL | |
| ... | ... | ... |

---

## Bug Reporting Template

**Bug ID**: 
**Test Case**: 
**Severity**: Critical / High / Medium / Low
**Description**: 
**Steps to Reproduce**:
1. 
2. 
3. 

**Expected Result**: 
**Actual Result**: 
**Screenshots**: 
**Environment**: 
- Browser: 
- OS: 
- Screen Size: 

---

## Sign-Off

- [ ] All critical test cases passed
- [ ] All high priority test cases passed
- [ ] Known issues documented
- [ ] Performance is acceptable
- [ ] Ready for production

**Tested By**: ________________
**Date**: ________________
**Signature**: ________________

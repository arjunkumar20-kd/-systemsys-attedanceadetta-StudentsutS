# Smart Attendance SaaS Platform Architecture

## System Overview
A multi-tenant SaaS platform for schools, colleges, and coaching institutes.

## Tech Stack
- **Frontend Web**: React.js, Tailwind CSS, Framer Motion
- **Mobile App**: React Native (Expo)
- **Backend**: Node.js, Express.js, Socket.IO
- **Database**: Firebase Firestore
- **Auth**: Firebase Auth
- **Real-Time**: Socket.IO + Firestore Snapshots

## Multi-Tenancy
- Each school is a separate document in the `schools` collection.
- Users are linked to schools via `schoolId`.
- Security rules ensure users can only access data from their own school.

## Attendance Flow
1. **Teacher** selects a class and method (Manual/QR/Face).
2. **Attendance** is recorded in Firestore.
3. **Socket.IO** broadcasts the event to the school room.
4. **Student/Parent** apps receive real-time updates via Firestore snapshots or Socket.IO.
5. **Admin** dashboard updates analytics in real-time.

## User Roles
1. **Super Admin**: Platform management, billing, school onboarding.
2. **School Admin**: School-specific settings, user management, class setup.
3. **Teacher**: Attendance marking, reporting.
4. **Student**: Attendance tracking, notifications.
5. **Parent**: Child tracking, alerts.

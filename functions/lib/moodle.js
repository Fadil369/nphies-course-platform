// Moodle API service for user creation and course enrollment
// Implements the actual API calls that were placeholders in server.js

export class MoodleAPI {
    constructor(config) {
        this.url = config.url;
        this.token = config.token;
        this.courseId = config.courseId;
        
        if (!this.url || !this.token) {
            throw new Error('Moodle URL and API token are required');
        }
    }

    /**
     * Check if user exists by email
     * @param {string} email - User email address
     * @returns {Promise<Object|null>} User object or null if not found
     */
    async getUserByEmail(email) {
        try {
            const params = new URLSearchParams({
                wstoken: this.token,
                wsfunction: 'core_user_get_users_by_field',
                moodlewsrestformat: 'json',
                field: 'email',
                'values[0]': email
            });

            const response = await fetch(`${this.url}/webservice/rest/server.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: params
            });

            const data = await response.json();
            
            if (data.exception) {
                throw new Error(`Moodle API error: ${data.message}`);
            }

            return data.length > 0 ? data[0] : null;

        } catch (error) {
            console.error('❌ Error checking user existence:', error);
            throw error;
        }
    }

    /**
     * Create new Moodle user
     * @param {Object} userData - User information
     * @returns {Promise<Object>} Created user object with ID
     */
    async createUser(userData) {
        try {
            // Generate random password for new user
            const password = this.generateRandomPassword();
            
            const params = new URLSearchParams({
                wstoken: this.token,
                wsfunction: 'core_user_create_users',
                moodlewsrestformat: 'json',
                'users[0][username]': userData.student_email,
                'users[0][firstname]': userData.student_name.split(' ')[0] || 'Student',
                'users[0][lastname]': userData.student_name.split(' ').slice(1).join(' ') || 'NPHIES',
                'users[0][email]': userData.student_email,
                'users[0][auth]': 'manual',
                'users[0][password]': password,
                'users[0][lang]': 'ar', // Default to Arabic
                'users[0][timezone]': 'Asia/Riyadh',
                'users[0][country]': 'SA'
            });

            const response = await fetch(`${this.url}/webservice/rest/server.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: params
            });

            const data = await response.json();
            
            if (data.exception) {
                throw new Error(`Moodle user creation error: ${data.message}`);
            }

            if (!data[0] || !data[0].id) {
                throw new Error('User creation failed - no user ID returned');
            }

            console.log('✅ Moodle user created:', data[0].id, userData.student_email);
            
            return {
                ...data[0],
                password: password // Include password for email notification
            };

        } catch (error) {
            console.error('❌ Error creating Moodle user:', error);
            throw error;
        }
    }

    /**
     * Enroll user in course
     * @param {number} userId - Moodle user ID
     * @param {number} courseId - Moodle course ID (optional, uses default)
     * @returns {Promise<Object>} Enrollment result
     */
    async enrollUser(userId, courseId = null) {
        try {
            const targetCourseId = courseId || this.courseId;
            
            const params = new URLSearchParams({
                wstoken: this.token,
                wsfunction: 'enrol_manual_enrol_users',
                moodlewsrestformat: 'json',
                'enrolments[0][roleid]': 5, // Student role ID
                'enrolments[0][userid]': userId,
                'enrolments[0][courseid]': targetCourseId
            });

            const response = await fetch(`${this.url}/webservice/rest/server.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: params
            });

            const data = await response.json();
            
            if (data.exception) {
                throw new Error(`Moodle enrollment error: ${data.message}`);
            }

            console.log('✅ User enrolled in course:', userId, targetCourseId);
            
            return {
                success: true,
                user_id: userId,
                course_id: targetCourseId,
                enrollment_id: `${userId}_${targetCourseId}` // Generate enrollment reference
            };

        } catch (error) {
            console.error('❌ Error enrolling user in course:', error);
            throw error;
        }
    }

    /**
     * Complete enrollment flow: check user existence, create if needed, enroll
     * @param {Object} enrollmentData - Payment and user data
     * @returns {Promise<Object>} Complete enrollment result
     */
    async enrollUserComplete(enrollmentData) {
        try {
            console.log('🎓 Starting Moodle enrollment for:', enrollmentData.student_email);

            // Step 1: Check if user exists
            let user = await this.getUserByEmail(enrollmentData.student_email);
            let isNewUser = false;

            // Step 2: Create user if doesn't exist
            if (!user) {
                console.log('👤 Creating new Moodle user:', enrollmentData.student_email);
                user = await this.createUser(enrollmentData);
                isNewUser = true;
            } else {
                console.log('👤 Using existing Moodle user:', user.id, enrollmentData.student_email);
            }

            // Step 3: Enroll user in course
            const enrollmentResult = await this.enrollUser(user.id);

            return {
                success: true,
                user_id: user.id,
                enrollment_id: enrollmentResult.enrollment_id,
                is_new_user: isNewUser,
                user_password: isNewUser ? user.password : null, // Only include password for new users
                course_url: `${this.url}/course/view.php?id=${this.courseId}`
            };

        } catch (error) {
            console.error('❌ Complete enrollment failed:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Generate random password for new users
     * @returns {string} Random password
     */
    generateRandomPassword() {
        const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
        let password = '';
        for (let i = 0; i < 12; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return password;
    }

    /**
     * Test Moodle API connection
     * @returns {Promise<Object>} Connection test result
     */
    async testConnection() {
        try {
            const params = new URLSearchParams({
                wstoken: this.token,
                wsfunction: 'core_webservice_get_site_info',
                moodlewsrestformat: 'json'
            });

            const response = await fetch(`${this.url}/webservice/rest/server.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: params
            });

            const data = await response.json();
            
            if (data.exception) {
                throw new Error(`Moodle API connection error: ${data.message}`);
            }

            return {
                success: true,
                site_name: data.sitename,
                moodle_version: data.release,
                functions: data.functions?.length || 0
            };

        } catch (error) {
            console.error('❌ Moodle connection test failed:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
}
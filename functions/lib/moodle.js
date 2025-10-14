/**
 * Moodle Web Services API Integration for NPHIES Course Platform
 * 
 * This service handles user creation and course enrollment in Moodle LMS.
 * It uses Moodle's REST API with token authentication.
 */

export class MoodleAPI {
    constructor(config) {
        this.url = config.url || 'https://lms.brainsait.com';
        this.token = config.token;
        this.courseId = config.courseId || 1;
        
        if (!this.token) {
            console.error('⚠️  MOODLE_API_TOKEN not configured');
        }
    }

    /**
     * Make a Moodle API call
     * @param {string} wsfunction - Web service function name
     * @param {Object} params - Function parameters
     * @returns {Promise<Object>} API response
     */
    async callMoodleAPI(wsfunction, params = {}) {
        if (!this.token) {
            throw new Error('Moodle API token not configured');
        }

        const url = new URL(`${this.url}/webservice/rest/server.php`);
        url.searchParams.set('wstoken', this.token);
        url.searchParams.set('wsfunction', wsfunction);
        url.searchParams.set('moodlewsrestformat', 'json');

        // Add function parameters
        Object.keys(params).forEach(key => {
            url.searchParams.set(key, params[key]);
        });

        try {
            const response = await fetch(url.toString(), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                }
            });

            if (!response.ok) {
                throw new Error(`Moodle API error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();

            // Check for Moodle error response
            if (data.exception || data.errorcode) {
                throw new Error(data.message || data.debuginfo || 'Moodle API error');
            }

            return data;
        } catch (error) {
            console.error('❌ Moodle API call failed:', error);
            throw error;
        }
    }

    /**
     * Generate a random password for new users
     * @returns {string} Random password
     */
    generatePassword() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
        let password = '';
        for (let i = 0; i < 12; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return password;
    }

    /**
     * Check if user exists by email
     * @param {string} email - User email address
     * @returns {Promise<Object|null>} User object or null
     */
    async getUserByEmail(email) {
        try {
            const result = await this.callMoodleAPI('core_user_get_users_by_field', {
                'field': 'email',
                'values[0]': email
            });

            if (Array.isArray(result) && result.length > 0) {
                console.log('👤 User found in Moodle:', email);
                return result[0];
            }

            console.log('👤 User not found in Moodle:', email);
            return null;
        } catch (error) {
            console.error('❌ Error checking user:', error);
            throw error;
        }
    }

    /**
     * Create a new Moodle user
     * @param {Object} userData - User information
     * @returns {Promise<Object>} Created user data
     */
    async createUser(userData) {
        try {
            const nameParts = userData.student_name.split(' ');
            const firstname = nameParts[0] || 'Student';
            const lastname = nameParts.slice(1).join(' ') || 'NPHIES';
            const username = userData.student_email.split('@')[0];
            const password = this.generatePassword();

            const params = {
                'users[0][username]': username,
                'users[0][firstname]': firstname,
                'users[0][lastname]': lastname,
                'users[0][email]': userData.student_email,
                'users[0][auth]': 'manual',
                'users[0][password]': password,
                'users[0][lang]': 'en', // Default language
                'users[0][timezone]': 'Asia/Riyadh'
            };

            const result = await this.callMoodleAPI('core_user_create_users', params);

            if (Array.isArray(result) && result.length > 0) {
                console.log('✅ User created in Moodle:', result[0].id);
                return {
                    id: result[0].id,
                    username: result[0].username,
                    password: password // Return password to send in email
                };
            }

            throw new Error('Failed to create user in Moodle');
        } catch (error) {
            console.error('❌ Error creating user:', error);
            throw error;
        }
    }

    /**
     * Enroll user in course
     * @param {number} userId - Moodle user ID
     * @param {number} courseId - Moodle course ID
     * @returns {Promise<Object>} Enrollment result
     */
    async enrollUser(userId, courseId = null) {
        try {
            const targetCourseId = courseId || this.courseId;

            const params = {
                'enrolments[0][roleid]': 5, // Student role (default)
                'enrolments[0][userid]': userId,
                'enrolments[0][courseid]': targetCourseId
            };

            await this.callMoodleAPI('enrol_manual_enrol_users', params);

            console.log('✅ User enrolled in course:', userId, targetCourseId);
            return { success: true, userId, courseId: targetCourseId };
        } catch (error) {
            console.error('❌ Error enrolling user:', error);
            throw error;
        }
    }

    /**
     * Complete enrollment flow: check user, create if needed, and enroll
     * @param {Object} enrollmentData - Payment and student data
     * @returns {Promise<Object>} Complete enrollment result
     */
    async enrollUserComplete(enrollmentData) {
        try {
            console.log('🎓 Starting Moodle enrollment for:', enrollmentData.student_email);

            // Step 1: Check if user exists
            let user = await this.getUserByEmail(enrollmentData.student_email);
            let isNewUser = false;
            let credentials = null;

            // Step 2: Create user if doesn't exist
            if (!user) {
                credentials = await this.createUser(enrollmentData);
                user = { id: credentials.id };
                isNewUser = true;
            }

            // Step 3: Enroll user in course
            await this.enrollUser(user.id);

            console.log('✅ Moodle enrollment complete:', enrollmentData.student_email);

            return {
                success: true,
                user_id: user.id,
                is_new_user: isNewUser,
                credentials: credentials // Will be null for existing users
            };
        } catch (error) {
            console.error('❌ Moodle enrollment failed:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
}

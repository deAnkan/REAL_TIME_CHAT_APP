import mongoose, {Schema} from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new Schema(
    {
        user_name:
        {
            type: String,
            required: true,
            trim: true,
        },
        email:
        {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        password:
        {
            type: String,
            required: true,
            trim: true,
        },
        profile_pic:
        {
            type: String,
            default: '',
        },
        otp:
        {
            type: String,
            default: '',
        },
        otp_expiry:
        {
            type: Date,
        },
        reset_password_token:
        {
            type: String,
            default: '',
        },
        reset_password_expiry:
        {
            type: Date,
        },
        isVerified:
        {
            type: Boolean,
            default: false,
        }
    }, { timestamps: true });



    UserSchema.pre('save', async function () {
        if (!this.isModified('password')) {
            return ;
        }
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        
    });

    UserSchema.methods.matchPassword = async function (Password) {
        return await bcrypt.compare(Password, this.password);
    };
    
const UserModel = mongoose.model('User', UserSchema);
export default UserModel;
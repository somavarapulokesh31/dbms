import React, { useEffect, useState } from 'react';
import './Home.css';
import { apibaseurl, callApi, imgurl } from '../lib';
import ProgressBar from './ProgressBar';
import Profile from './Profile';
import UserManager from './UserManager';

const Home = () => {
    const [fullname, setFullname] = useState("");
    const [isProgress, setIsProgress] = useState("");
    const [token, setToken] = useState("");
    const [menuList, setMenuList] = useState([]);
    const [activeComponent, setActiveComponent] = useState(null);
    const [activeMenu, setActiveMenu] = useState(0);

    useEffect(()=>{
        const storedtoken = localStorage.getItem("token");
        if(!storedtoken)
            logout();
        else{
            setToken(storedtoken);
            setIsProgress(true);
            callApi("GET", apibaseurl + "/authservice/uinfo", null, null, loadUinfo, storedtoken);
        }
    }, []);

    const allMenus = [
        { mid: 1, menu: "Dashboard", icon: "dashboard.png" },
        { mid: 2, menu: "My Task", icon: "mytask.png" },
        { mid: 3, menu: "Task Manager", icon: "taskmanager.png" },
        { mid: 4, menu: "User Manager", icon: "usermanager.png" },
        { mid: 5, menu: "My Profile", icon: "myprofile.png" }
    ];

    const roleMenuMap = {
        "Admin":   [1, 2, 3, 4, 5],
        "Manager": [1, 3, 5],
        "User":    [1, 2, 5]
    };

    function loadUinfo(res){
        setIsProgress(false);
        if(res.code != 200){
            setMenuList(allMenus);
            return;
        }
        setFullname(res.fullname);

        // menulist is empty from backend, derive from JWT role
        if(res.menulist && res.menulist.length > 0){
            setMenuList(res.menulist);
        } else {
            try {
                const payload = JSON.parse(atob(localStorage.getItem("token").split('.')[1]));
                const role = payload.role; // 1=User, 2=Manager, 3=Admin
                const mids = roleMenuMap[role === 1 ? "User" : role === 2 ? "Manager" : "Admin"] || [1,2,3,4,5];
                setMenuList(allMenus.filter(m => mids.includes(m.mid)));
            } catch {
                setMenuList(allMenus);
            }
        }
    }

    function logout(){
        localStorage.clear();
        window.location.replace("/");
    }

    function loadModule(mid){
        setIsProgress(true);
        setActiveMenu(mid);
        const component = {
            4: <UserManager logout={logout} />,
            5: <Profile logout={logout} />
        };
        setActiveComponent(component[mid]);
        setIsProgress(false);
    }

    return (
        <div className='home'>
            <div className='home-header'>
                <img src="/logo.png" alt='' />
                <div className='info'>
                    {fullname}
                    <img src="/shutdown.png" alt='' onClick={()=>logout()} />
                </div>
            </div>
            <div className='home-workspace'>
                <div className='home-menus'>
                    <ul>
                        {menuList.map((m)=>(
                            <li key={m.mid} className={activeMenu==m.mid? 'active': ''} onClick={()=>loadModule(m.mid)}><img src={imgurl + m.icon} alt='' />{m.menu}</li>
                        ))}
                    </ul>
                </div>
                <div className='home-content'>{activeComponent}</div>
            </div>
            <div className='home-footer'>Copyright @ 2026. All rights reserved.</div>

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default Home;

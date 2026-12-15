import React, { useState } from 'react';
import './Experience.css';

const Experience = () => {
  const [openItems, setOpenItems] = useState({});

  // Open or close an experience card
  const toggleItem = (category, index) => {
    const key = `${category}-${index}`;

    setOpenItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // WORK EXPERIENCE
  const workExperiences = [
    {
      title: 'Tech & Robotic Coach',
      duration: 'Oct 2026 - Present',
      organization: 'Digikidz Learning Centre',
      description:
        'As a Tech & Robotic Coach at Digikidz Learning Centre, I guide students in learning programming concepts, robotics, and digital engineering through interactive project-based learning. In this role, I teach visual programming logic, game development, 3D design, as well as robot assembly and programming using various educational platforms and kits such as Scratch, Construct 3, RPG Maker, Tinkercad, Lego Education (EV3 & Spike), Makerzoid, and Superbot. This experience sharpens my ability to simplify complex technical concepts, structure learning materials, and cultivate computational thinking and problem-solving skills in students.',
      responsibilities: [
        'Taught programming fundamentals, computational logic, and game development using Scratch, Construct 3, and RPG Maker.',
        'Guided students in mechanical assembly and robot programming using Lego Education (EV3 & Spike), Makerzoid, and Superbot, as well as 3D modeling with Tinkercad.',
        'Prepared weekly lesson goals and regularly evaluated and compiled student progress reports.',
        'Mentored students in completing creative technology projects and documented learning outcomes for educational publications.',
      ],
    },
    {
      title: 'Software Developer Intern',
      duration: 'Jul 2026 - Present',
      organization: 'Kantor Wilayah Telkom 1',
      description:
        'As a Software Developer Intern at Kantor Wilayah Telkom 1, I contribute to developing digital solutions to support the operational needs of the SSGS unit. During my internship, I developed a Telegram bot using JavaScript to support unit operations, built a statistical dashboard website to visualize data from the database developed during the internship, and created a program to automate invoice generation. These projects provide practical experience in software development, database integration, and process automation to improve operational efficiency.',
      responsibilities: [
        'Developed a Telegram bot using JavaScript to support SSGS unit operations.',
        'Built a statistical dashboard website to display and monitor data from the SSGS database.',
        'Developed a program to automate invoice generation.',
        'Supported the development and maintenance of digital systems based on operational requirements.',
      ],
    },
    {
      title: 'IT Support Intern',
      duration: 'Jan 2026 - Feb 2026',
      organization:
        'Regional Revenue Agency of North Sumatra Province (Bapenda Prov. Sumut)',
      description:
        'As an IT Support Intern at the Regional Revenue Agency of North Sumatra Province (Badan Pendapatan Daerah Provinsi Sumatera Utara), I assisted with daily information technology operations to support administrative and operational activities. My responsibilities included providing technical assistance, helping maintain hardware and software, and troubleshooting basic technical problems. This experience strengthened my technical problem-solving skills and provided practical exposure to IT support in a government office environment.',
      responsibilities: [
        'Provided technical support for computers, printers, and office IT equipment.',
        'Assisted in installing, configuring, and maintaining software and operating systems.',
        'Troubleshot basic hardware, software, and network connectivity issues.',
        'Helped users resolve technical problems and IT-related inquiries.',
        'Supported data organization, system documentation, and daily IT operations.',
        'Collaborated with staff to help ensure reliable technology services.',
      ],
    },
    {
      title: 'Graphic Designer',
      duration: 'Dec 2022 - Dec 2023',
      organization: 'Mari Pro Photo Studio',
      description:
        'As a Graphic Designer at Mari Pro Photo Studio, I created design concepts tailored to client needs, including photo albums, invitations, promotional materials, and studio branding. I also edited and retouched photographs using Adobe Photoshop and Lightroom and developed graphic materials for social media and other digital platforms. I collaborated with photographers and the creative team to deliver visual content that aligned with project requirements and deadlines.',
      responsibilities: [
        'Designed marketing materials and promotional content.',
        'Edited and retouched photographs.',
        'Collaborated with photographers on visual concepts.',
        'Maintained brand consistency across design materials.',
      ],
    },
    {
      title: 'Kitchen Staff',
      duration: 'Aug 2022 - Dec 2022',
      organization: 'Mie Gacoan',
      description:
        'As a Kitchen Staff member at Mie Gacoan, I prepared and cooked various menu items, including cheese prawns, rambutan prawns, dim sum, and noodles according to established recipes and standards. I maintained kitchen cleanliness, managed food ingredients properly, and followed health and safety procedures. I also worked closely with the team to maintain smooth kitchen operations during busy periods and shift-based schedules.',
      responsibilities: [
        'Prepared ingredients and carried out cooking processes.',
        'Maintained kitchen cleanliness and hygiene standards.',
        'Assisted with food presentation and plating.',
        'Supported team coordination during busy periods.',
      ],
    },
    {
      title: 'Freelance Illustrator',
      duration: 'May 2021 - Present',
      organization: 'Independent',
      description:
        'As a Freelance Illustrator specializing in character design, I create original illustrations tailored to client needs across different creative projects. My work involves developing concepts, preparing sketches, refining character designs, and incorporating client feedback. I use digital illustration tools to produce visual artwork for various media while maintaining communication with clients and delivering work according to agreed requirements and deadlines.',
      responsibilities: [
        'Created custom illustrations for digital and print media.',
        'Developed character designs and concept art.',
        'Communicated with clients to understand project requirements.',
        'Refined artwork based on feedback and creative direction.',
        'Delivered artwork according to project deadlines.',
      ],
    },
  ];

  // ORGANIZATIONAL EXPERIENCE
  const organizationExperiences = [
    {
      title: 'Treasurer I (General Treasurer)',
      duration: 'Aug 2025 - Present',
      organization:
        'Student Association of Software Engineering Technology Study Program',
      description:
        'As Treasurer I (General Treasurer) of the Student Association for the Software Engineering Technology Study Program at Medan State Polytechnic, I am responsible for managing organizational finances, coordinating budget planning, recording transactions, and preparing financial reports. I work with other organizational members to support activity planning, monitor expenditures, and ensure that financial resources are allocated effectively. This role strengthens financial accountability, transparency, and responsible fund management within the student association.',
      responsibilities: [
        'Managed organizational budgets, income, and expenditures.',
        'Maintained accurate financial records and transaction documentation.',
        'Prepared financial reports to support transparency and accountability.',
        'Coordinated budget planning and financial requirements for organizational activities.',
        'Monitored fund allocation to support effective program implementation.',
      ],
    },
    {
      title:
        'Part of Decoration, Publication, and Documentation (DPD) Division',
      duration: 'Aug 2024 - Jul 2025',
      organization:
        'Student Association of Software Engineering Technology Study Program',
      description:
        'As part of the Decoration, Publication, and Documentation (DPD) Division of the Student Association for the Software Engineering Technology Study Program at Medan State Polytechnic, I contributed to student activities through visual design, event decoration, publication, and documentation. I helped create promotional materials, prepare event decorations, and document organizational activities through photographs and other media. This experience developed my creativity, communication, teamwork, and visual documentation skills.',
      responsibilities: [
        'Designed promotional materials for student events.',
        'Documented organizational activities and meetings.',
        'Coordinated decorations for various student programs.',
        'Supported the publication of student association materials.',
      ],
    },
    {
      title: 'Head of Arts and Culture Division',
      duration: 'Feb 2020 - Feb 2021',
      organization: "Student Council of Santo Thomas 3 High School",
      description:
        'As Head of the Arts and Culture Division in the Student Council at Santo Thomas 3 High School, I participated in planning and organizing student activities, particularly those involving art, event decoration, and documentation. I helped coordinate creative concepts and supported event implementation to create engaging experiences for students.',
      responsibilities: [
        'Led the Arts and Culture Division and coordinated its activities.',
        'Planned and implemented decorations for student council events.',
        'Managed photo and video documentation for events.',
        'Participated in event planning and execution.',
      ],
    },
    {
      title: 'Head of Arts Extracurricular',
      duration: 'Jun 2021 - May 2022',
      organization: 'Arts Extracurricular of Santo Thomas 3 High School',
      description:
        'As Head of the Arts Extracurricular at Santo Thomas 3 High School, I led creative initiatives to improve the school environment and encourage student participation in artistic activities. My work included organizing a mural painting project, helping prepare decorations and stage equipment for art performances, and coordinating art competitions for special occasions such as Independence Day.',
      responsibilities: [
        'Organized a mural painting project to improve the school environment.',
        'Supported event decoration and stage equipment preparation for art performances.',
        'Organized art competitions for special occasions, including Independence Day.',
        'Encouraged student participation in creative and artistic activities.',
      ],
    },
  ];

  // Reusable experience card
  const renderExperienceItem = (exp, index, category) => {
    const key = `${category}-${index}`;
    const isOpen = Boolean(openItems[key]);
    const detailsId = `experience-details-${key}`;

    return (
      <div key={key} className="experience-wrapper">
        <div
          className={`experience-card ${isOpen ? 'expanded' : ''}`}
          onClick={() => toggleItem(category, index)}
          role="button"
          tabIndex={0}
          aria-expanded={isOpen}
          aria-controls={detailsId}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              toggleItem(category, index);
            }
          }}
        >
          <div className="experience-header">
            <h4>{exp.title}</h4>

            <div className="experience-meta">
              <span className="duration">{exp.duration}</span>
              <span className="organization">{exp.organization}</span>
            </div>

            <div className="dropdown-arrow" aria-hidden="true">
              {isOpen ? '▲' : '▼'}
            </div>
          </div>
        </div>

        <div
          id={detailsId}
          className={`experience-details ${isOpen ? 'show' : ''}`}
          aria-hidden={!isOpen}
        >
          <p className="experience-description">{exp.description}</p>

          <div className="responsibilities">
            <h5>Key Responsibilities:</h5>

            <ul>
              {exp.responsibilities.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section id="experience" className="section">
      <div className="section-container">
        <h2 className="section-title">Experience</h2>

        {/* WORK EXPERIENCE */}
        <div className="experience-section">
          <h3 className="experience-category">WORK</h3>

          <div className="experience-container">
            {workExperiences.map((exp, index) =>
              renderExperienceItem(exp, index, 'work')
            )}
          </div>
        </div>

        {/* ORGANIZATIONAL EXPERIENCE */}
        <div className="experience-section">
          <h3 className="experience-category">ORGANIZATION</h3>

          <div className="experience-container">
            {organizationExperiences.map((exp, index) =>
              renderExperienceItem(exp, index, 'organization')
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Experience;

import java from '../assets/devicon/java.svg';
import spring from '../assets/devicon/spring.svg';
import aws from '../assets/devicon/amazonwebservices.svg';
import kafka from '../assets/devicon/apachekafka.svg';
import terraform from '../assets/devicon/terraform.svg';
import python from '../assets/devicon/python.svg';
import react from '../assets/devicon/react.svg';

const stack = [
  ['Java', java], ['Spring Boot', spring], ['AWS', aws], ['Kafka', kafka],
  ['Terraform', terraform], ['Python', python], ['React', react],
];

export default function TechStack() {
  return (
    <ul className="layout stack" aria-label="Technology stack">
      {stack.map(([name, logo]) => (
        <li key={name}>
          <img src={logo} alt="" width="28" height="28" />
          {name}
        </li>
      ))}
    </ul>
  );
}
